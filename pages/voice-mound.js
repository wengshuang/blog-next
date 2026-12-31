import Head from 'next/head'
import VoiceMound from '../components/VoiceMound'

const mobileStyle = '@media (max-width: 960px) { div.container { padding: 0 12px; } }'

export default function VoiceMoundPage() {
  return (
    <>
      <Head>
        <title>语音山丘</title>
        <style>{mobileStyle}</style>
      </Head>
      <VoiceMound />
    </>
  )
}
