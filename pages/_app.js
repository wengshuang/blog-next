import Header from '../components/Header'
import '../styles/globals.css'

export default function MyApp({ Component, pageProps }) {
  return (
    <>
      <Header />
      <Component {...pageProps} />
      <footer className="credits">
        本站动效均参考他人作品复现，仅供学习交流。感谢原作者的创意与分享。
      </footer>
    </>
  )
}
