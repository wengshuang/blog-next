import { useState } from 'react'
import styles from '../styles/Calendar.module.css'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const cells = Array.from({ length: 35 }, (_, i) => i + 1)

export default function Calendar() {
  const [days, setDays] = useState([9, 11, 12, 17, 18, 19, 20, 26, 27])

  function toggle(day) {
    setDays(prev => prev.indexOf(day) < 0 ? prev.concat(day) : prev.filter(d => d !== day))
  }

  return (
    <main className={styles.page}>
      <section className={styles.calendar}>
        <header>
          <strong>March 2027</strong>
          <output>{days.length} {days.length === 1 ? 'day' : 'days'} off</output>
          <button onClick={() => setDays([])}>Clear</button>
        </header>
        <div className={styles.week}>
          {weekdays.map(name => <span key={name}>{name}</span>)}
        </div>
        <div className={styles.dates}>
          <svg viewBox="0 0 840 480" aria-hidden="true">
            <defs>
              <filter id="melt" filterUnits="userSpaceOnUse" x="-40" y="-40" width="920" height="560">
                <feGaussianBlur stdDeviation="14" />
                <feColorMatrix values="1 0 0 0 0
                                       0 1 0 0 0
                                       0 0 1 0 0
                                       0 0 0 36 -17" />
              </filter>
            </defs>
            <g fill="#19171c" filter="url(#melt)">
              {cells.slice(0, 31).map((day, i) => (
                <rect
                  key={day}
                  className={days.indexOf(day) >= 0 ? styles.selected : ''}
                  x={i % 7 * 120 + 3}
                  y={Math.floor(i / 7) * 96 + 3}
                  width="114"
                  height="90"
                  rx="14"
                />
              ))}
            </g>
          </svg>
          {cells.map(day => (
            <button
              key={day}
              disabled={day > 31}
              aria-pressed={days.indexOf(day) >= 0}
              onClick={() => toggle(day)}
            >
              {day > 31 ? day - 31 : day}
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
