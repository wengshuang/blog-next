import { useEffect, useRef, useState } from 'react'
import styles from '../styles/Calendar.module.css'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })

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

function Selection({ days, cells, height }) {
  const [sizes, setSizes] = useState(() => cells.map(day => Number(days.indexOf(day) >= 0)))
  const current = useRef(sizes)

  useEffect(() => {
    const from = current.current
    const to = cells.map(day => Number(days.indexOf(day) >= 0))
    if (to.every((end, i) => end === from[i])) return
    const start = performance.now()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame
    function draw(now) {
      const t = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / 320))
      const progress = t * t * (3 - 2 * t)
      current.current = to.map((end, i) => from[i] + (end - from[i]) * progress)
      setSizes(current.current)
      if (t < 1) frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [days, cells])

  return (
    <svg viewBox={`0 0 840 ${height}`} aria-hidden="true" fill="#19171c">
      {sizes.map((size, i) => {
        if (!size) return null
        const col = i % 7
        const row = Math.floor(i / 7)
        const right = col < 6 && sizes[i + 1]
        const down = sizes[i + 7]
        return (
          <g key={i} transform={`translate(${col * 120 + 60} ${row * 96 + 48})`}>
            <rect x="-57" y="-45" width="114" height="90" rx="26" transform={`scale(${size})`} />
            {right > 0 && <path d={bridge(size, right, 120, 45)} />}
            {down > 0 && <path transform="rotate(90)" d={bridge(size, down, 96, 57)} />}
            {[-1, 1].map(x => [-1, 1].map(y => {
              if (col + x < 0 || col + x > 6) return null
              const join = Math.min(size, sizes[i + x], sizes[i + y * 7] || 0)
              if (join <= .85) return null
              // 三格相邻时补内凹圆弧，四格相邻时覆盖交点。
              const scale = (join - .85) / .15
              return (
                <path key={`${x},${y}`} d="M-4 -4 H32 V0 A32 32 0 0 0 0 32 H-4Z"
                  transform={`translate(${(37 + 20 * scale) * x} ${(25 + 20 * scale) * y}) scale(${x * scale} ${y * scale})`} />
              )
            }))}
          </g>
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
  if (!today) return null

  const year = today.getFullYear()
  const month = today.getMonth() + shift
  const days = selected[shift] || []
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const last = new Date(year, month + 1, 0).getDate()
  const rows = Math.ceil((offset + last) / 7)
  const cells = Array.from({ length: rows * 7 }, (_, i) => i + 1 - offset)
  const height = rows * 96

  function setDays(next) {
    setSelected(prev => Object.assign({}, prev, { [shift]: next }))
  }

  function toggle(day) {
    setDays(days.indexOf(day) < 0 ? days.concat(day) : days.filter(d => d !== day))
  }

  return (
    <main className={styles.page}>
      <section className={styles.calendar}>
        <header>
          <div className={styles.month}>
            <button aria-label="上个月" onClick={() => setShift(shift - 1)}>‹</button>
            <strong aria-live="polite">{monthFormat.format(first)}</strong>
            <button aria-label="下个月" onClick={() => setShift(shift + 1)}>›</button>
          </div>
          <output>{days.length} {days.length === 1 ? 'day' : 'days'} off</output>
          <button onClick={() => setDays([])}>Clear</button>
        </header>
        <div className={styles.week}>
          {weekdays.map(name => <span key={name}>{name}</span>)}
        </div>
        <div className={styles.dates} style={{ aspectRatio: `840 / ${height}` }}>
          <Selection key={month} days={days} cells={cells} height={height} />
          {cells.map(day => (
            <button
              key={day}
              disabled={day < 1 || day > last}
              aria-pressed={days.indexOf(day) >= 0}
              onClick={() => toggle(day)}
            >
              {new Date(year, month, day).getDate()}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
