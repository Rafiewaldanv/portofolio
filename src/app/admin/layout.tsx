import type { Metadata } from 'next'
import { Mona_Sans } from 'next/font/google'
import './admin.css'

const utama = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--huruf' })

export const metadata: Metadata = { title: 'Admin portofolio', robots: { index: false, follow: false } }

export default function Tata({ children }: { children: React.ReactNode }) {
  return <html lang="id" className={utama.variable}><body>{children}</body></html>
}
