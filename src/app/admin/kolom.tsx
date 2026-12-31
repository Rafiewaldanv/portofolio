'use client'
import Image from 'next/image'
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { Bahasa, Gambar, T } from '@/lib/isi'
import { unggah } from './aksi'

export const BahasaEdit = createContext<Bahasa>('id')
export const kosong = (): T => ({ id: '', en: '' })

type Dasar = { label: string; bantuan?: ReactNode; galat?: string; panjang?: boolean }

export function Teks({ label, bantuan, galat, panjang, nilai, ganti, jenis = 'text', contoh }: Dasar & { nilai: string; ganti: (s: string) => void; jenis?: string; contoh?: string }) {
  const id = useId()
  const sifat = { id, value: nilai, placeholder: contoh, 'aria-describedby': `${id}-b`, 'aria-invalid': !!galat || undefined, onChange: (e: { target: { value: string } }) => ganti(e.target.value) }
  return (
    <div className="kolom">
      <label htmlFor={id}>{label}</label>
      {panjang ? <textarea rows={3} {...sifat} /> : <input type={jenis} {...sifat} />}
      <p id={`${id}-b`} className={galat ? 'galat' : 'bantuan'}>{galat ?? bantuan}</p>
    </div>
  )
}

/** Kolom dua bahasa. Yang tampil mengikuti pilihan bahasa di atas halaman. */
export function TeksT({ nilai, ganti, label, bantuan, ...sisa }: Dasar & { nilai: T; ganti: (t: T) => void }) {
  const lang = useContext(BahasaEdit)
  const ikut = (id: string): T => (id.trim() ? { id, en: id, basi: true } : { id, en: '' })
  const ubah = (s: string) => ganti(lang === 'en' ? { id: nilai.id, en: s, tangan: true } : nilai.tangan ? { ...nilai, id: s } : ikut(s))
  const catatan = !nilai.id.trim() ? bantuan
    : nilai.tangan ? <>Kamu ubah sendiri, jadi tidak ikut teks Indonesia. <button type="button" className="ikut" onClick={() => ganti(ikut(nilai.id))}>Ikuti teks Indonesia lagi</button></>
      : nilai.basi ? 'Masih sama dengan teks Indonesia.' : 'Mengikuti teks Indonesia. Boleh diubah.'
  return (
    <Teks {...sisa} label={lang === 'en' ? `${label} (Inggris)` : label} nilai={nilai[lang]} contoh={lang === 'en' ? nilai.id : undefined}
      bantuan={lang === 'en' ? catatan : bantuan} ganti={ubah} />
  )
}

export function Pilih<K extends string>({ label, nilai, pilihan, ganti, bantuan }: { label: string; nilai: K; pilihan: [K, string][]; ganti: (k: K) => void; bantuan?: string }) {
  const id = useId()
  return (
    <div className="kolom">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={nilai} aria-describedby={`${id}-b`} onChange={(e) => ganti(e.target.value as K)}>{pilihan.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      <p id={`${id}-b`} className="bantuan">{bantuan}</p>
    </div>
  )
}

/** Foto HP sering di atas 4 MB, jadi dikecilkan di browser sebelum dikirim. */
async function kecilkan(f: File) {
  if (!f.type.startsWith('image/')) return f
  const b = await createImageBitmap(f)
  const k = Math.min(1, 2880 / Math.max(b.width, b.height))
  if (k === 1 && f.size < 3.5 * 1024 * 1024) return f
  const c = new OffscreenCanvas(Math.round(b.width * k), Math.round(b.height * k))
  c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height)
  return new File([await c.convertToBlob({ type: 'image/webp', quality: 0.95 })], 'gambar.webp', { type: 'image/webp' })
}

export function Unggah({ tombol, video, selesai, banyak }: { tombol: string; video?: boolean; banyak?: boolean; selesai: (h: { src: string; w: number; h: number; tembus: boolean }) => void }) {
  const [sibuk, setSibuk] = useState(false)
  const [galat, setGalat] = useState('')
  const ref = useRef<HTMLInputElement>(null)
  const kirim = async (berkas: File[]) => {
    setSibuk(true)
    setGalat('')
    for (const b of berkas) {
      try {
        const f = new FormData()
        f.set('berkas', await kecilkan(b))
        const h = await unggah(f)
        if ('galat' in h) setGalat(`${b.name}: ${h.galat}`)
        else if (!!video !== !h.w) setGalat(video ? 'Itu gambar. Pilih video MP4 atau WebM.' : 'Itu video. Pilih gambar JPG, PNG, atau WebP.')
        else selesai(h)
      } catch {
        setGalat(`${b.name} tidak bisa diunggah. Simpan sebagai JPG atau PNG, atau coba lagi.`)
      }
    }
    setSibuk(false)
  }
  return (
    <div className="unggah">
      <input ref={ref} type="file" hidden multiple={banyak} accept={video ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp,image/avif'} onChange={(e) => { const b = [...(e.target.files ?? [])]; e.target.value = ''; if (b.length) kirim(b) }} />
      <button type="button" onClick={() => ref.current?.click()} disabled={sibuk}>{sibuk ? 'Mengunggah' : tombol}</button>
      <p role="status" className="galat">{galat}</p>
    </div>
  )
}

export function KolomGambar({ judul, nilai, ganti, bantuan, tembus }: { judul: string; nilai: Gambar; ganti: (g: Gambar) => void; bantuan?: string; tembus?: boolean }) {
  const [peringatan, setPeringatan] = useState('')
  return (
    <div className="kolom-gambar">
      <div className={`pratinjau ${tembus ? 'tembus' : ''}`}>{nilai.src ? <Image src={nilai.src} alt="" width={nilai.w} height={nilai.h} sizes="360px" quality={90} /> : <span>Belum ada gambar</span>}</div>
      <div>
        <h4>{judul}</h4>
        <p className="bantuan">{bantuan}{nilai.src && ` Ukuran sekarang ${nilai.w} x ${nilai.h}.`}</p>
        <Unggah tombol={nilai.src ? 'Ganti gambar' : 'Pilih gambar'} selesai={(h) => {
          setPeringatan(tembus && !h.tembus ? 'Foto ini masih punya latar, jadi akan tampil sebagai kotak. Lebih bagus PNG tanpa latar.' : h.w < 1200 && !tembus ? 'Gambarnya kecil dan bisa terlihat buram. Usahakan lebar 1440 atau lebih.' : '')
          ganti({ ...nilai, src: h.src, w: h.w, h: h.h })
        }} />
        {peringatan && <p className="peringatan">{peringatan}</p>}
        <TeksT label="Isi gambar" nilai={nilai.alt} ganti={(alt) => ganti({ ...nilai, alt })} bantuan="Dibacakan untuk pengunjung yang tidak bisa melihat gambar." />
      </div>
    </div>
  )
}

/** Daftar yang bisa ditambah, dihapus, dan diurutkan. */
export function Daftar<X>({ judul, isi, ganti, baru, tambah, bantuan, children }: { judul: string; isi: X[]; ganti: (x: X[]) => void; baru?: () => X; tambah?: string; bantuan?: string; children: (x: X, ganti: (x: X) => void) => ReactNode }) {
  return (
    <fieldset className="daftar">
      <legend>{judul}</legend>
      {bantuan && <p className="bantuan">{bantuan}</p>}
      <ol>
        {isi.map((x, i) => (
          <li key={i}>
            <div className="daftar-isi">{children(x, (y) => ganti(isi.map((z, k) => (k === i ? y : z))))}</div>
            <div className="daftar-alat">
              <Urut i={i} jumlah={isi.length} nama={`${judul} nomor ${i + 1}`} pindah={(k) => ganti(pindahkan(isi, i, k))} />
              <button type="button" onClick={() => ganti(isi.filter((_, k) => k !== i))} aria-label={`Hapus ${judul} nomor ${i + 1}`}>Hapus</button>
            </div>
          </li>
        ))}
      </ol>
      {baru && <button type="button" onClick={() => ganti([...isi, baru()])}>{tambah}</button>}
    </fieldset>
  )
}

export const pindahkan = <X,>(a: X[], dari: number, ke: number) => {
  const b = [...a]
  b.splice(ke, 0, ...b.splice(dari, 1))
  return b
}

export const Urut = ({ i, jumlah, nama, pindah }: { i: number; jumlah: number; nama: string; pindah: (ke: number) => void }) => (
  <span className="urut">
    <button type="button" disabled={i === 0} onClick={() => pindah(i - 1)} aria-label={`Naikkan ${nama}`}><svg viewBox="0 0 24 24" aria-hidden><path d="M12 19V5M6 11l6-6 6 6" /></svg></button>
    <button type="button" disabled={i === jumlah - 1} onClick={() => pindah(i + 1)} aria-label={`Turunkan ${nama}`}><svg viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M6 13l6 6 6-6" /></svg></button>
  </span>
)

export function Tanya({ buka, judul, isi, ya, batal, lakukan }: { buka: boolean; judul: string; isi: string; ya: string; batal: () => void; lakukan: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (buka) ref.current?.showModal(); else ref.current?.close() }, [buka])
  return (
    <dialog ref={ref} onClose={batal} aria-label={judul}>
      <h3>{judul}</h3>
      <p>{isi}</p>
      <div className="deret"><button type="button" onClick={batal} autoFocus>Batal</button><button type="button" className="bahaya" onClick={lakukan}>{ya}</button></div>
    </dialog>
  )
}
