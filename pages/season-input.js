import Head from 'next/head'
import { useRef, useState } from 'react'
import SeasonInput from '../components/SeasonInput'
import styles from '../styles/Season.module.css'

const ideas = {
  spring: '为我设计一座开满雏菊的秘密花园',
  summer: '画一座阳光穿过海面的水下城市',
  autumn: '在枫叶林里建一间温暖的小木屋',
  winter: '帮我堆一个戴着红围巾的雪人'
}

export default function SeasonPage() {
  const [theme, setTheme] = useState('spring')
  const [text, setText] = useState('')
  const [notes, setNotes] = useState([])
  const input = useRef(null)

  function insert(idea) {
    const field = input.current
    field.setRangeText(idea, field.selectionStart, field.selectionEnd, 'end')
    setText(field.value)
    field.focus()
  }

  function save(note) {
    setNotes(list => [{ id: list.length + 1, note }, ...list])
    setText('')
    input.current.focus()
  }

  return (
    <main className={styles.page}>
      <Head><title>四季灵感簿</title></Head>
      <div className={styles.content}>
        <SeasonInput ref={input} theme={theme} onThemeChange={setTheme}
          value={text} onChange={event => setText(event.target.value)}
          onSubmit={save} submitLabel="记录灵感" placeholder="写下此刻的灵感…"
          actions={
            <button type="button" aria-label="插入当季灵感" title="插入当季灵感" onClick={() => insert(ideas[theme])}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 12h18M12 3v18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          }
        />
        <p className={styles.hint}>＋ 插入灵感　 ·　 Enter 记录到当前页面</p>
        <ul className={styles.notes} aria-live="polite">
          {notes.map(({ id, note }) => (
            <li key={id}>
              <button type="button" title="插入输入框" onClick={() => insert(note)}>{note}</button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}

SeasonPage.standalone = true
