import Head from 'next/head'
import VoiceMound from '../components/VoiceMound'

// 全局 .container 固定 960px，仅在本页让它适配手机宽度；放在 Head 里，离开页面时会自动移除
const mobileStyle = '@media (max-width: 960px) { div.container { width: 100%; padding: 0 12px; } }'

export default function VoiceMoundPage() {
  return (
    <>
      <Head>
        <title>语音山丘-weng的博客</title>
        <style>{mobileStyle}</style>
      </Head>
      <VoiceMound />
    </>
  )
}
