import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { notFound } from 'next/navigation'
import { ambilIsi, ambilTerbit } from '@/lib/data'
import { bahasa, punyaCerita, type Bahasa } from '@/lib/isi'
import { label } from '@/lib/label'
import { Gambar } from '@/komponen/Gambar'
import { Geser } from '@/komponen/Geser'
import { Ikon } from '@/komponen/Ikon'
import { Kaki } from '@/komponen/Kaki'
import { Kepala } from '@/komponen/Kepala'
import { Rekaman } from '@/komponen/Rekaman'

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const { proyek } = (await ambilTerbit()).data
  return proyek.filter((p) => p.tampil && p.masalah.id.trim()).map(({ slug }) => ({ slug }))
}

async function ambil(params: Props['params']) {
  const { lang, slug } = (await params) as { lang: Bahasa; slug: string }
  if (!bahasa.includes(lang)) notFound()
  const { d, draf } = await ambilIsi(lang)
  const cerita = d.proyek.filter(punyaCerita)
  const i = cerita.findIndex((p) => p.slug === slug)
  if (i < 0) notFound()
  return { lang, d, draf, t: label[lang], p: cerita[i], berikut: cerita[(i + 1) % cerita.length] }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { p, d } = await ambil(params)
  const jalur = `/karya/${p.slug}`
  return { title: `${p.nama}, ${d.profil.nama}`, description: p.kalimat, alternates: { languages: { id: `/id${jalur}`, en: `/en${jalur}` } } }
}

export default async function Cerita({ params }: Props) {
  const { lang, d, draf, t, p, berikut } = await ambil(params)
  const c = t.cerita
  return (
    <>
      <Kepala lang={lang} nama={d.profil.nama} draf={draf} jalur={`/karya/${p.slug}`} />
      <main id="isi" className="cerita">
        <div className="cerita-kepala">
          <a className="tautan" href={`/${lang}/karya`}>{c.kembali}</a>
          <h1>{p.nama}</h1>
          <p>{p.kalimat}</p>
        </div>
        <div className="cerita-sampul" style={{ viewTransitionName: `k-${p.slug}` } as CSSProperties}>
          {p.video
            ? <Rekaman src={p.video} poster={p.sampul.src} label={{ jeda: t.jeda, putar: t.putar }} />
            : <Gambar src={p.sampul.src} alt={p.sampul.alt} width={1440} height={900} sizes="92vw" priority />}
        </div>
        {p.catatan && <p className="catatan tepi">{p.catatan}</p>}
        <dl className="cerita-data">
          <div><dt>{c.waktu}</dt><dd>{p.waktu}</dd></div>
          <div><dt>{c.peran}</dt><dd>{c.peranIsi}</dd></div>
          <div><dt>{c.tek}</dt><dd>{p.tek}</dd></div>
          <div><dt>GitHub</dt><dd>{p.kode ? <a className="berikon" href={p.kode}><Ikon nama="github" />{t.lihatKode}</a> : c.privat}</dd></div>
          {p.situs && <div><dt>{c.situs}</dt><dd><a className="berikon" href={p.situs}>{t.bukaSitus}<Ikon nama="luar" /></a></dd></div>}
        </dl>
        <section className="cerita-baris">
          <h2>{c.masalah}</h2>
          <p className="besar">{p.masalah}</p>
        </section>
        {p.alur.length > 0 && (
          <section className="cerita-alur">
            <h2>{c.alur}</h2>
            <ol>{p.alur.map((x) => <li key={x}>{x}</li>)}</ol>
          </section>
        )}
        {p.bangun.length > 0 && (
          <section className="cerita-baris">
            <h2>{c.bangun}</h2>
            <div className="cerita-bangun">{p.bangun.map((x) => <div key={x.judul}><h3>{x.judul}</h3><p>{x.isi}</p></div>)}</div>
          </section>
        )}
        {p.galeri.length > 0 && (
          <div className="galeri">
            <Geser label={{ sebelum: t.sebelum, sesudah: t.sesudah }} nama={p.nama}>
              {p.galeri.map((g) => <li key={g.src} data-tegak={g.h > g.w || undefined}><figure><Gambar src={g.src} alt={g.alt} width={g.w} height={g.h} sizes="(max-width: 900px) 84vw, 70vw" /><figcaption className="catatan" aria-hidden>{g.alt}</figcaption></figure></li>)}
            </Geser>
          </div>
        )}
        {p.batas && (
          <section className="cerita-baris">
            <h2>{c.batas}</h2>
            <p>{p.batas}</p>
          </section>
        )}
        <a className="berikut" href={`/${lang}/karya/${berikut.slug}`}>
          <span><span>{c.berikut}</span><strong>{berikut.nama}</strong></span>
          <Gambar src={berikut.sampul.src} alt="" width={1440} height={900} sizes="(max-width: 900px) 92vw, 40vw" style={{ viewTransitionName: `k-${berikut.slug}` } as CSSProperties} />
        </a>
      </main>
      <Kaki lang={lang} d={d} />
    </>
  )
}
