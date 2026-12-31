import 'server-only'
import { cache } from 'react'
import { draftMode } from 'next/headers'
import { sudahMasuk } from './akun'
import awal from './awal.json'
import { db } from './db'
import { satuBahasa, type Bahasa, type Data } from './isi'

const mula = (): Data => {
  const d = structuredClone(awal) as Data
  d.kontak.wa ||= process.env.NEXT_PUBLIC_WA ?? ''
  return d
}

export async function ambilTerbit() {
  const r = await (await db()).execute('SELECT data, waktu FROM terbit ORDER BY id DESC LIMIT 1')
  return r.rows[0] ? { data: JSON.parse(String(r.rows[0].data)) as Data, waktu: Number(r.rows[0].waktu) } : { data: mula(), waktu: 0 }
}

export async function ambilDraf() {
  const r = await (await db()).execute('SELECT data, rev, waktu FROM draf WHERE id = 1')
  if (r.rows[0]) return { data: JSON.parse(String(r.rows[0].data)) as Data, rev: Number(r.rows[0].rev), waktu: Number(r.rows[0].waktu) }
  return { ...(await ambilTerbit()), rev: 0 }
}

/** Isi untuk halaman umum. Draf butuh mode draf dan sesi yang masih berlaku, jadi hilang begitu keluar. */
export const ambilIsi = cache(async (lang: Bahasa) => {
  const draf = (await draftMode()).isEnabled && (await sudahMasuk())
  const d = satuBahasa((await (draf ? ambilDraf() : ambilTerbit())).data, lang)
  d.proyek = d.proyek.filter((p) => p.tampil && p.nama && p.sampul.src)
  d.jejak.daftar = d.jejak.daftar.filter((x) => x.judul && x.gambar.src)
  return { d, draf }
})
