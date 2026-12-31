'use client'
import { useEffect, useRef, useState } from 'react'
import { BATAS, punyaCerita, type Bahasa, type Jenis, type Karya } from '@/lib/isi'
import type { Label } from '@/lib/label'
import { Gambar } from './Gambar'
import { Geser } from './Geser'
import { Ikon } from './Ikon'
import { Lembar } from './Lembar'
import { Magnet } from './Magnet'

const Muka = ({ src }: { src: string }) => <span className="muka"><Gambar src={src} alt="" width={1280} height={800} sizes="(max-width: 900px) 84vw, 40vw" /></span>

/** Kartu proyek. Yang punya cerita membuka halamannya, sisanya membuka lembar dari bawah. */
export function KaryaLain({ proyek, t, lang, semua = false }: { proyek: Karya[]; t: Label; lang: Bahasa; semua?: boolean }) {
  const [pilih, setPilih] = useState<Karya | null>(null)
  const [buka, setBuka] = useState(false)
  const kartu = proyek.map((k) => {
    const isi = <><Muka src={k.sampul.src} /><strong>{k.nama}</strong><span>{k.kalimat}</span><small className="catatan">{k.catatan}</small></>
    return (
      <li key={k.slug}>
        {punyaCerita(k)
          ? <a className="kartu-kecil" href={`/${lang}/karya/${k.slug}`}>{isi}</a>
          : <button className="kartu-kecil" aria-haspopup="dialog" onClick={() => { setPilih(k); setBuka(true) }}>{isi}</button>}
      </li>
    )
  })
  return (
    <>
      {semua ? <Lembaran proyek={proyek} kartu={kartu} t={t} /> : <Geser label={t} nama={t.lainnya}>{kartu}</Geser>}
      <Lembar buka={buka} tutup={() => setBuka(false)} judul={pilih?.nama ?? ''} labelTutup={t.tutup}>
        {pilih && (
          <div className="rincian">
            <div><Muka key={pilih.slug} src={pilih.sampul.src} /><p className="catatan">{pilih.catatan}</p></div>
            <div>
              <h3>{pilih.nama}</h3>
              <p>{pilih.ringkas || pilih.kalimat}</p>
              <p className="tek">{pilih.tek}</p>
              <div className="aksi">
                {pilih.situs && <a className="tombol gelap" href={pilih.situs}>{t.bukaSitus}<Ikon nama="luar" /></a>}
                {pilih.kode && <a className={pilih.situs ? 'tautan' : 'tombol gelap'} href={pilih.kode}><Ikon nama="github" />{t.lihatKode}</a>}
              </div>
            </div>
          </div>
        )}
      </Lembar>
    </>
  )
}

/** Halaman "Semua karya": saringan jenis dan 9 proyek per halaman. */
function Lembaran({ proyek, kartu, t }: { proyek: Karya[]; kartu: React.ReactNode[]; t: Label }) {
  const [jenis, setJenis] = useState<Jenis | 'semua'>('semua')
  const [hal, setHal] = useState(0)
  const atas = useRef<HTMLDivElement>(null)

  // Saringan dan halaman ikut tersimpan di alamat, jadi tombol kembali dan tautan tetap tepat.
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const j = q.get('jenis')
    if (j && j in t.jenis) setJenis(j as Jenis)
    setHal(Math.max(0, (Number(q.get('hal')) || 1) - 1))
  }, [t])
  const pindah = (j: Jenis | 'semua', h: number) => {
    setJenis(j)
    setHal(h)
    const q = new URLSearchParams()
    if (j !== 'semua') q.set('jenis', j)
    if (h) q.set('hal', String(h + 1))
    history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}`)
  }

  const cocok = kartu.filter((_, i) => jenis === 'semua' || proyek[i].jenis === jenis)
  const jumlah = Math.max(1, Math.ceil(cocok.length / BATAS.semua))
  const kini = Math.min(hal, jumlah - 1)
  const ganti = (h: number) => { pindah(jenis, h); atas.current?.scrollIntoView({ block: 'start' }) }
  return (
    <div ref={atas} className="lembaran">
      <div className="saring" role="group" aria-label={t.saring}>
        {(Object.keys(t.jenis) as (Jenis | 'semua')[]).filter((j) => j === 'semua' || proyek.some((p) => p.jenis === j)).map((j) => (
          <button key={j} aria-pressed={j === jenis} onClick={() => pindah(j, 0)}>{t.jenis[j]}</button>
        ))}
      </div>
      <ul className="kisi-semua">{cocok.slice(kini * BATAS.semua, (kini + 1) * BATAS.semua)}</ul>
      {jumlah > 1 && (
        <nav className="halaman" aria-label={t.halaman}>
          <Magnet><button onClick={() => ganti(kini - 1)} disabled={!kini} aria-label={t.sebelum}><Ikon nama="kiri" /></button></Magnet>
          <span aria-live="polite">{t.halaman} {kini + 1} {t.dari} {jumlah}</span>
          <Magnet><button onClick={() => ganti(kini + 1)} disabled={kini === jumlah - 1} aria-label={t.sesudah}><Ikon nama="kanan" /></button></Magnet>
        </nav>
      )}
    </div>
  )
}
