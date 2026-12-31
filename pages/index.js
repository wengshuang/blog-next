import Head from 'next/head'
import Link from 'next/link'
import styles from '../styles/Home.module.css'

export default function Home() {
  return (
    <main>
      <Head><title>作品集</title></Head>
      <nav className={styles.links} aria-label="作品导航">
        <Link href="/voice-mound">语音山丘</Link>
        <Link href="/calendar">液态日历</Link>
        <Link href="/season-input">四季输入框</Link>
        <Link href="/zhongxiang">中象</Link>
      </nav>
    </main>
  )
}
