import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ambilIsi } from '@/lib/data'
import { bahasa, type Bahasa } from '@/lib/isi'
import { label } from '@/lib/label'
import { Kaki } from '@/komponen/Kaki'
import { KaryaLain } from '@/komponen/KaryaLain'
import { Kepala } from '@/komponen/Kepala'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Bahasa
  if (!bahasa.includes(lang)) return {}
  const { d } = await ambilIsi(lang)
  return { title: `${label[lang].semua}, ${d.profil.nama}`, description: d.profil.ringkasan, alternates: { languages: { id: '/id/karya', en: '/en/karya' } } }
}

export default async function SemuaKarya({ params }: Props) {
  const lang = (await params).lang as Bahasa
  if (!bahasa.includes(lang)) notFound()
  const { d, draf } = await ambilIsi(lang)
  const t = label[lang]
  return (
    <>
      <Kepala lang={lang} nama={d.profil.nama} draf={draf} jalur="/karya" />
      <main id="isi" className="semua">
        <h1>{t.semua}</h1>
        <KaryaLain proyek={d.proyek} t={t} lang={lang} semua />
      </main>
      <Kaki lang={lang} d={d} />
    </>
  )
}
