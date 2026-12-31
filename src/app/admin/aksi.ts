'use server'
import { createHash } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import sharp from 'sharp'
import { bolehCoba, bukaSesi, lupakanGagal, sandiTersimpan, tutupSesi, wajibMasuk, wajibPintu } from '@/lib/akun'
import { ambilDraf } from '@/lib/data'
import { db } from '@/lib/db'
import type { Data } from '@/lib/isi'
import { periksaData, type Masalah } from '@/lib/periksa'
import { buatSandi, cocokSandi } from '@/lib/sandi'

export type Hasil = { galat?: string; kabar?: string }
const teks = (f: FormData, k: string) => String(f.get(k) ?? '')
const SERING = 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.'

export async function masuk(_: Hasil, f: FormData): Promise<Hasil> {
  await wajibPintu()
  if (!(await bolehCoba())) return { galat: SERING }
  const simpanan = await sandiTersimpan()
  if (!simpanan || !(await cocokSandi(teks(f, 'sandi'), simpanan))) return { galat: 'Password salah.' }
  await lupakanGagal()
  await bukaSesi()
  redirect('/admin')
}

export async function keluar() {
  await wajibPintu()
  await tutupSesi()
  ;(await draftMode()).disable()
  redirect('/admin/masuk')
}

export async function gantiSandi(_: Hasil, f: FormData): Promise<Hasil> {
  await wajibMasuk()
  if (!(await bolehCoba())) return { galat: SERING }
  if (!(await cocokSandi(teks(f, 'lama'), (await sandiTersimpan())!))) return { galat: 'Password lama salah.' }
  await lupakanGagal()
  const baru = teks(f, 'baru')
  if (baru.length < 12 || baru.length > 200) return { galat: 'Password baru minimal 12 huruf atau angka.' }
  if (baru !== teks(f, 'ulang')) return { galat: 'Kedua password baru belum sama.' }
  await (await db()).execute({ sql: 'UPDATE akun SET sandi = ? WHERE id = 1', args: [await buatSandi(baru)] })
  await tutupSesi(true)
  await bukaSesi()
  return { kabar: 'Password diganti. Perangkat lain otomatis keluar.' }
}

/** `rev` mencegah dua tab saling menimpa tanpa ketahuan. */
export async function simpanDraf(data: Data, rev: number): Promise<{ rev: number; waktu: number } | { galat: string }> {
  await wajibMasuk()
  const waktu = Date.now()
  const c = await db()
  const isi = JSON.stringify(data)
  const r = rev === 0
    ? await c.execute({ sql: 'INSERT INTO draf VALUES (1, ?, 1, ?) ON CONFLICT DO NOTHING', args: [isi, waktu] })
    : await c.execute({ sql: 'UPDATE draf SET data = ?, rev = rev + 1, waktu = ? WHERE id = 1 AND rev = ?', args: [isi, waktu, rev] })
  return r.rowsAffected ? { rev: rev + 1, waktu } : { galat: 'Isinya sudah diubah di tab atau perangkat lain. Muat ulang halaman ini dulu.' }
}

export async function terbitkan(): Promise<{ masalah: Masalah[] } | { waktu: number }> {
  await wajibMasuk()
  const { data } = await ambilDraf()
  const masalah = periksaData(data)
  if (masalah.length) return { masalah }
  const waktu = Date.now()
  await (await db()).execute({ sql: 'INSERT INTO terbit (data, waktu) VALUES (?, ?)', args: [JSON.stringify(data), waktu] })
  revalidatePath('/', 'layout')
  return { waktu }
}

export async function riwayat() {
  await wajibMasuk()
  const r = await (await db()).execute('SELECT id, waktu FROM terbit ORDER BY id DESC LIMIT 30')
  return r.rows.map((x) => ({ id: Number(x.id), waktu: Number(x.waktu) }))
}

export async function ambilVersi(id: number): Promise<Data | null> {
  await wajibMasuk()
  const r = await (await db()).execute({ sql: 'SELECT data FROM terbit WHERE id = ?', args: [id] })
  return r.rows[0] ? JSON.parse(String(r.rows[0].data)) : null
}

const simpanMedia = async (isi: Buffer, jenis: string, akhiran: string) => {
  const id = `${createHash('sha256').update(isi).digest('hex').slice(0, 24)}.${akhiran}`
  await (await db()).execute({ sql: 'INSERT INTO media VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING', args: [id, jenis, new Uint8Array(isi), Date.now()] })
  return `/media/${id}`
}

/** Jenis berkas dibaca dari isinya, bukan dari namanya. Gambar ditulis ulang, jadi data lokasi foto ikut hilang. */
export async function unggah(f: FormData): Promise<{ src: string; w: number; h: number; tembus: boolean } | { galat: string }> {
  await wajibMasuk()
  const berkas = f.get('berkas')
  if (!(berkas instanceof File) || berkas.size < 16) return { galat: 'Berkasnya kosong.' }
  // shortcut: berkas disimpan di database dan dibatasi 4 MB (batas kiriman Vercel), pindah ke Vercel Blob bila perlu video panjang
  if (berkas.size > 4 * 1024 * 1024) return { galat: 'Ukurannya lebih dari 4 MB. Kecilkan dulu.' }
  const isi = Buffer.from(await berkas.arrayBuffer())
  if (isi.subarray(4, 8).toString() === 'ftyp' && !/^(avif|heic|mif1)/.test(isi.subarray(8, 12).toString())) return { src: await simpanMedia(isi, 'video/mp4', 'mp4'), w: 0, h: 0, tembus: false }
  if (isi.readUInt32BE(0) === 0x1a45dfa3) return { src: await simpanMedia(isi, 'video/webm', 'webm'), w: 0, h: 0, tembus: false }
  try {
    const gambar = sharp(isi, { limitInputPixels: 80_000_000 })
    const m = await gambar.metadata()
    if (!['jpeg', 'png', 'webp', 'avif', 'heif'].includes(m.format ?? '')) throw new Error('format')
    const { data, info } = await gambar.rotate().resize({ width: 2880, height: 2880, fit: 'inside', withoutEnlargement: true }).webp({ quality: 90, smartSubsample: true }).toBuffer({ resolveWithObject: true })
    return { src: await simpanMedia(data, 'image/webp', 'webp'), w: info.width, h: info.height, tembus: !!m.hasAlpha }
  } catch {
    return { galat: 'Berkas ini tidak bisa dibaca. Pakai JPG, PNG, WebP, atau video MP4.' }
  }
}
