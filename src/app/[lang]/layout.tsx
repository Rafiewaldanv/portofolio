import type { Metadata, Viewport } from 'next'
import { Mona_Sans } from 'next/font/google'
import { ambilIsi } from '@/lib/data'
import { bahasa, type Bahasa } from '@/lib/isi'
import '../gaya.css'

const utama = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--huruf' })

type Props = { params: Promise<{ lang: string }> }

export const generateStaticParams = () => bahasa.map((lang) => ({ lang }))
export const viewport: Viewport = { themeColor: '#0a1a3c' }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Bahasa
  if (!bahasa.includes(lang)) return {}
  const { profil } = (await ambilIsi(lang)).d
  return { title: profil.judulHalaman, description: profil.ringkasan, alternates: { languages: { id: '/id', en: '/en' } } }
}

export default async function Tata({ children, params }: Props & { children: React.ReactNode }) {
  const { lang } = await params
  return (
    <html lang={lang} className={utama.variable}>
      <body>{children}</body>
    </html>
  )
}
