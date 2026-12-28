import { useEffect, useRef, useState } from 'react'
import createMound from './mound'
import style from './index.module.css'

function formatTime(sec) {
  const total = Math.floor(sec)
  const rest = total % 60
  return Math.floor(total / 60) + ':' + (rest < 10 ? '0' : '') + rest
}

export default function VoiceCard({
  type,
  label,
  words,
  listening,
  elapsed,
  getLevel,
  isLive,
  onSettled,
  onStop,
  onStart
}) {
  const canvasRef = useRef(null)
  const moundRef = useRef(null)
  const wordRefs = useRef({})
  const launched = useRef({})
  // 两张卡片的粒子落定时间不同，各自记录已落定的单词
  const [settled, setSettled] = useState({})

  const markSettled = (id) => setSettled((prev) => Object.assign({}, prev, { [id]: true }))

  useEffect(() => {
    const mound = createMound(canvasRef.current, {
      type,
      getLevel,
      isLive,
      onSettled: (id) => {
        markSettled(id)
        onSettled(id)
      }
    })
    moundRef.current = mound
    window.addEventListener('resize', mound.resize)
    return () => {
      window.removeEventListener('resize', mound.resize)
      mound.destroy()
    }
  }, [])

  useEffect(() => {
    // 停止或重新开始时清掉未落定的单词，避免飞进下一次会话
    if (!listening || !words.length) {
      moundRef.current.clear()
      return
    }
    const box = canvasRef.current.getBoundingClientRect()
    words.forEach((word) => {
      if (launched.current[word.id]) return
      launched.current[word.id] = true
      // 切换视图后重新挂载的卡片，直接显示已落定的单词
      if (word.settled) {
        markSettled(word.id)
        return
      }
      const el = wordRefs.current[word.id]
      const rect = el.getBoundingClientRect()
      const { fontSize, fontFamily } = window.getComputedStyle(el)
      moundRef.current.flyWord({
        id: word.id,
        text: word.text,
        font: fontSize + ' ' + fontFamily,
        x: rect.left - box.left,
        y: rect.top - box.top
      })
    })
  }, [words, listening])

  return (
    <div className={style.cardWrap}>
      {label && <div className={style.badge}>{label}</div>}
      <div className={style.card}>
        <canvas ref={canvasRef} className={style.mound}></canvas>
        <div className={style.transcript}>
          {words.length ? (
            words.map((word) => (
              <span
                key={word.id}
                ref={(el) => {
                  wordRefs.current[word.id] = el
                }}
                className={style.word + ' ' + (settled[word.id] || !listening ? style.show : '')}
              >
                {word.text + ' '}
              </span>
            ))
          ) : (
            <span className={style.placeholder}>{listening ? 'Listening...' : '点击演示或麦克风开始'}</span>
          )}
        </div>
        {listening && (
          <div className={style.timer}>
            <i></i>
            {formatTime(elapsed)}
          </div>
        )}
        <button
          type="button"
          className={style.action}
          aria-label={listening ? '停止' : '开始'}
          onClick={listening ? onStop : onStart}
        >
          <i className={listening ? style.stop : style.play}></i>
        </button>
      </div>
    </div>
  )
}
