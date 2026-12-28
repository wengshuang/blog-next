import { useEffect, useRef, useState } from 'react'
import VoiceCard from './VoiceCard'
import style from './index.module.css'

const DEMO_WORDS = 'Remind me to call Maya tomorrow morning, then book a quiet table for two.'.split(' ')

const VIEWS = [
  { key: 'both', name: '全部' },
  { key: 'glyphs', name: 'A 字符' },
  { key: 'dots', name: 'B 圆点' }
]

const CARDS = [
  { type: 'glyphs', label: 'A' },
  { type: 'dots', label: 'B' }
]

export default function VoiceMound() {
  const [view, setView] = useState('both')
  const [mode, setMode] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [words, setWords] = useState([])
  const [note, setNote] = useState('演示模式无需麦克风；麦克风模式会跟随你的声音。')
  const modeRef = useRef('')
  const levelRef = useRef(0)
  const startAt = useRef(0)
  const wordSeq = useRef(0)
  const spoken = useRef([])
  const demoTimer = useRef(0)
  const clockTimer = useRef(0)
  const rafRef = useRef(0)
  const recRef = useRef(null)
  const audioRef = useRef(null)

  const getLevel = () => levelRef.current
  const isLive = () => modeRef.current !== ''

  const changeMode = (value) => {
    modeRef.current = value
    setMode(value)
  }

  const addWord = (text) => {
    wordSeq.current += 1
    const id = wordSeq.current
    setWords((prev) => prev.concat({ id, text, settled: false }))
  }

  const settleWord = (id) => {
    setWords((prev) => prev.map((word) => (word.id === id ? Object.assign({}, word, { settled: true }) : word)))
  }

  const release = () => {
    clearTimeout(demoTimer.current)
    clearInterval(clockTimer.current)
    cancelAnimationFrame(rafRef.current)
    if (recRef.current) {
      recRef.current.onresult = null
      recRef.current.onend = null
      recRef.current.stop()
      recRef.current = null
    }
    if (audioRef.current) {
      audioRef.current.stream.getTracks().forEach((track) => track.stop())
      audioRef.current.ctx.close()
      audioRef.current = null
    }
  }

  const stop = () => {
    release()
    changeMode('')
    setElapsed(0)
    setWords((prev) => prev.map((word) => Object.assign({}, word, { settled: true })))
  }

  const begin = (nextMode) => {
    release()
    changeMode(nextMode)
    spoken.current = []
    setWords([])
    setElapsed(0)
    startAt.current = Date.now()
    clockTimer.current = setInterval(() => setElapsed((Date.now() - startAt.current) / 1000), 200)
  }

  // 每帧更新一次音量，驱动山丘高度
  const runLevel = (calcLevel) => {
    const tick = () => {
      levelRef.current = calcLevel((Date.now() - startAt.current) / 1000)
      rafRef.current = requestAnimationFrame(tick)
    }
    tick()
  }

  const runDemo = () => {
    begin('demo')
    setNote('演示模式：自动播放示例句，无需麦克风。')
    runLevel((t) => 0.28 + 0.5 * Math.abs(Math.sin(t * 5.4)) * (0.55 + 0.45 * Math.sin(t * 1.6)))

    let index = 0
    const next = () => {
      if (index >= DEMO_WORDS.length) {
        demoTimer.current = setTimeout(stop, 900)
        return
      }
      addWord(DEMO_WORDS[index])
      index += 1
      demoTimer.current = setTimeout(next, 460)
    }
    demoTimer.current = setTimeout(next, 700)
  }

  const startSpeech = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) {
      setNote('当前浏览器不支持语音识别，山丘仍会跟随声音，可用演示模式查看文字飞入。')
      return
    }
    const rec = new Recognition()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'
    rec.onresult = (e) => {
      const now = Array.from(e.results)
        .filter((result) => result.isFinal)
        .map((result) => result[0].transcript)
        .join(' ')
        .split(/\s+/)
        .filter(Boolean)
      now.slice(spoken.current.length).forEach(addWord)
      spoken.current = now
    }
    // 浏览器静音一段时间会自动结束识别，会话未停止时重新开启
    rec.onend = () => {
      spoken.current = []
      rec.start()
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        rec.onend = null
        setNote('语音识别不可用，山丘仍会跟随声音，可用演示模式查看文字飞入。')
      }
    }
    recRef.current = rec
    rec.start()
    setNote('正在聆听，说出的单词会从山丘飞入字幕。')
  }

  const runMic = () => {
    begin('mic')
    const session = startAt.current
    const isCurrent = () => modeRef.current === 'mic' && startAt.current === session
    const idle = (message) => {
      setNote(message)
      runLevel((t) => 0.18 + 0.08 * Math.sin(t * 1.7))
    }

    if (!navigator.mediaDevices) {
      idle('当前浏览器无法使用麦克风，山丘保持待机动画，可改用演示模式。')
      return
    }

    setNote('正在请求麦克风权限...')
    navigator.mediaDevices.getUserMedia({ audio: true }).then(
      (stream) => {
        if (!isCurrent()) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        const ctx = new AudioCtx()
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 1024
        ctx.createMediaStreamSource(stream).connect(analyser)
        ctx.resume()
        audioRef.current = { stream, ctx }

        const data = new window.Uint8Array(analyser.fftSize)
        runLevel(() => {
          analyser.getByteTimeDomainData(data)
          const sum = data.reduce((total, value) => total + Math.pow((value - 128) / 128, 2), 0)
          return Math.min(1, 0.16 + Math.sqrt(sum / data.length) * 5.2)
        })
        startSpeech()
      },
      () => {
        if (isCurrent()) idle('麦克风权限被拒绝，山丘保持待机动画，可改用演示模式。')
      }
    )
  }

  useEffect(() => {
    const timer = setTimeout(runDemo, 400)
    return () => {
      clearTimeout(timer)
      modeRef.current = ''
      release()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== 'Space' || e.target.tagName === 'BUTTON') return
      e.preventDefault()
      if (isLive()) stop()
      else runDemo()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className={style.page}>
      <div className={style.toolbar}>
        <button type="button" className={mode === 'demo' ? style.on : ''} onClick={runDemo}>
          演示
        </button>
        <button type="button" className={mode === 'mic' ? style.on : ''} onClick={runMic}>
          麦克风
        </button>
        <button type="button" onClick={stop}>
          停止
        </button>
        <span className={style.sep}></span>
        {VIEWS.map((item) => (
          <button
            type="button"
            key={item.key}
            className={view === item.key ? style.on : ''}
            onClick={() => setView(item.key)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p className={style.note}>{note}</p>
      {CARDS.filter((card) => view === 'both' || view === card.type).map((card) => (
        <VoiceCard
          key={card.type}
          type={card.type}
          label={view === 'both' ? card.label : ''}
          words={words}
          listening={mode !== ''}
          elapsed={elapsed}
          getLevel={getLevel}
          isLive={isLive}
          onSettled={settleWord}
          onStop={stop}
          onStart={runDemo}
        />
      ))}
    </div>
  )
}
