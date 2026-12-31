import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import style from './index.module.css'

const examples = [
  { href: '/season-input', name: '四季输入框', icon: 'M20 4C11 4 2 8 5 17C14 21 20 14 20 4ZM3 21l12-12' },
  { href: '/voice-mound', name: '语音山丘', icon: 'M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4' },
  { href: '/calendar', name: '液态日历', icon: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18M8 15h2m4 0h2' }
]

export default function Header() {
  const { pathname, basePath } = useRouter()
  const current = pathname === '/' ? examples[0].href : pathname

  return (
    <header className={style.header} data-light={current === '/calendar'}>
      <Head>
        <title>Weng Lab</title>
        <link rel="icon" href={`${basePath}/favicon.ico`} />
      </Head>
      <Link href="/">
        <a className={style.brand} aria-label="Weng Lab 首页">
          <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
            <path d="M3 8l6 15 6-15 6 15 6-15" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
          </svg>
          Weng Lab
        </a>
      </Link>
      <nav className={style.nav} aria-label="切换示例">
        {examples.map(({ href, name, icon }) => (
          <Link key={href} href={href}>
            <a aria-current={current === href ? 'page' : undefined}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d={icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {name}
            </a>
          </Link>
        ))}
      </nav>
      <a className={style.github} href="https://github.com/wengshuang?tab=repositories" target="_blank" rel="noreferrer">
        GitHub ↗
      </a>
    </header>
  )
}
