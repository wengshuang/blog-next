import { memo, useEffect, useMemo, useRef, useState } from 'react'
import styles from '../styles/Calendar.module.css'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]]

function getMonth(today, shift) {
  const year = today.getFullYear()
  const month = today.getMonth() + shift
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const last = new Date(year, month + 1, 0).getDate()
  const rows = Math.ceil((offset + last) / 7)
  const cells = Array.from({ length: rows * 7 }, (_, i) => {
    const day = i + 1 - offset
    const disabled = day < 1 || day > last
    return { day, disabled, label: disabled ? new Date(year, month, day).getDate() : day }
  })
  return { title: monthFormat.format(first), cells, height: rows * 96 }
}

// 两端贴合日期的圆角切点，中间的连接随选中进度收窄或展平。
function bridge(a, b, length, radius) {
  const left = (length / 2 - 29) * a
  const right = length - (length / 2 - 29) * b
  const mid = (left + right) / 2
  const width = radius * Math.max(0, (Math.min(a, b) - .45) / .55)
  if (!width) return ''

  const u = (left + mid) / 2
  const v = (right + mid) / 2
  const h = radius * a
  const k = radius * b
  return `M${left} ${-h} C${u} ${-h} ${u} ${-width} ${mid} ${-width}
    S${v} ${-k} ${right} ${-k} V${k}
    C${v} ${k} ${v} ${width} ${mid} ${width} S${u} ${h} ${left} ${h}Z`
}

// 只有自身或相邻日期的尺寸变化时，才重新绘制该格。
const Tile = memo(function Tile({ index, size, left, right, up, down }) {
  const col = index % 7
  const row = Math.floor(index / 7)
  return (
    <g transform={`translate(${col * 120 + 60} ${row * 96 + 48})`}>
      <rect x="-57" y="-45" width="114" height="90" rx="26" transform={`scale(${size})`} />
      {right > 0 && <path d={bridge(size, right, 120, 45)} />}
      {down > 0 && <path transform="rotate(90)" d={bridge(size, down, 96, 57)} />}
      {corners.map(([x, y]) => {
        const join = Math.min(size, x < 0 ? left : right, y < 0 ? up : down)
        if (join <= .85) return null
        // 三格相邻时补内凹圆弧，四格相邻时覆盖交点。
        const scale = (join - .85) / .15
        const inset = 20 * (1 - scale)
        return (
          <path
            key={`${x},${y}`}
            d="M-4 -4 H32 V0 A32 32 0 0 0 0 32 H-4Z"
            transform={`translate(${(57 - inset) * x} ${(45 - inset) * y}) scale(${x * scale} ${y * scale})`}
          />
        )
      })}
    </g>
  )
})

function Selection({ cells, target, height }) {
  const [sizes, setSizes] = useState(target)
  const current = useRef(sizes)

  useEffect(() => {
    const from = current.current
    if (target === from) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = target
      setSizes(target)
      return
    }
    const start = performance.now()
    let frame
    function draw(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 320))
      const progress = t * t * (3 - 2 * t)
      current.current = t === 1 ? target : target.map((end, i) => from[i] + (end - from[i]) * progress)
      setSizes(current.current)
      if (t < 1) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [target])

  return (
    <svg viewBox={`0 0 840 ${height}`} aria-hidden="true" fill="#19171c">
      {cells.map(({ day }, i) => {
        const size = sizes[i]
        if (!size) return null
        const col = i % 7
        return (
          <Tile
            key={day}
            index={i}
            size={size}
            left={col ? sizes[i - 1] : 0}
            right={col < 6 ? sizes[i + 1] : 0}
            up={sizes[i - 7] || 0}
            down={sizes[i + 7] || 0}
          />
        )
      })}
    </svg>
  )
}

export default function Calendar() {
  const [today, setToday] = useState(null)
  const [shift, setShift] = useState(0)
  const [selected, setSelected] = useState({ 0: [9, 11, 12, 17, 18, 19, 20, 26, 27] })

  useEffect(() => setToday(new Date()), [])
  const month = useMemo(() => today && getMonth(today, shift), [today, shift])
  if (!month) return null

  const { title, cells, height } = month
  const days = selected[shift] || []
  const isSelected = day => days.indexOf(day) !== -1
  const target = cells.map(({ day }) => Number(isSelected(day)))

  function setDays(next) {
    setSelected(prev => Object.assign({}, prev, { [shift]: next }))
  }

  function toggle(day) {
    setDays(isSelected(day) ? days.filter(d => d !== day) : days.concat(day))
  }

  return (
    <main className={styles.page}>
      <section className={styles.calendar}>
        <header>
          <div className={styles.month}>
            <button aria-label="上个月" onClick={() => setShift(shift - 1)}>‹</button>
            <strong aria-live="polite">{title}</strong>
            <button aria-label="下个月" onClick={() => setShift(shift + 1)}>›</button>
          </div>
          <output>{days.length} {days.length === 1 ? 'day' : 'days'} off</output>
          <button onClick={() => setDays([])}>Clear</button>
        </header>
        <div className={styles.week}>
          {weekdays.map(name => <span key={name}>{name}</span>)}
        </div>
        <div className={styles.dates} style={{ aspectRatio: `840 / ${height}` }}>
          <Selection key={shift} cells={cells} target={target} height={height} />
          {cells.map(({ day, disabled, label }) => (
            <button
              key={day}
              disabled={disabled}
              aria-pressed={isSelected(day)}
              onClick={() => toggle(day)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
