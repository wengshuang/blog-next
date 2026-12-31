import { forwardRef, useEffect, useRef } from 'react'
import animate from './scene'
import styles from './index.module.css'

const seasons = [
  ['spring', '春', 'M12 8C5 0 0 11 8 12C0 18 11 24 12 16C19 24 24 13 16 12C24 5 13 0 12 8ZM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4'],
  ['summer', '夏', 'M2 8q2 2 5 0t5 0t5 0t5 0M2 13q2 2 5 0t5 0t5 0t5 0M2 18q2 2 5 0t5 0t5 0t5 0'],
  ['autumn', '秋', 'M5 18C-1 6 14 7 20 3C21 18 14 23 5 18ZM3 21L15 10'],
  ['winter', '冬', 'M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4']
]

function Icon({ path }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  )
}

const SeasonInput = forwardRef(function SeasonInput({
  theme = 'spring', onThemeChange, value, onChange, onSubmit, actions,
  placeholder = '想创造点什么？', submitLabel = '发送', ...props
}, ref) {
  const canvas = useRef(null)
  useEffect(() => animate(canvas.current, theme), [theme])

  function submit(event) {
    event.preventDefault()
    if (value.trim()) onSubmit(value.trim())
  }

  function handleKey(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
      submit(event)
    }
  }

  return (
    <div className={styles.root} data-season={theme}>
      <form className={styles.field} onSubmit={submit}>
        <canvas aria-hidden="true" ref={canvas} className={styles.scene} />
        <textarea rows={2} aria-label={placeholder} placeholder={placeholder} onKeyDown={handleKey}
          {...props} ref={ref} value={value} onChange={onChange} />
        <div className={styles.actions}>
          {actions}
          <button className={styles.send} aria-label={submitLabel} title={submitLabel} disabled={!value.trim()}>
            <Icon path="M12 20V4M5 11l7-7 7 7" />
          </button>
        </div>
      </form>
      {onThemeChange && (
        <div className={styles.switcher} role="group" aria-label="切换季节">
          {seasons.map(([key, label, path]) => (
            <button type="button" key={key} aria-pressed={theme === key}
              onMouseDown={event => event.preventDefault()} onClick={() => onThemeChange(key)}>
              <Icon path={path} />{label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
})

export default SeasonInput
