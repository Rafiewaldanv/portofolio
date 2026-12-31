import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { db } from './db'
import { KUE_PINTU, KUE_SESI, pintuTerbuka, sifatKue } from './pintu'

const HARI = 86_400_000
const JEDA = 15 * 60_000
const ringkas = (t: string) => createHash('sha256').update(t).digest('hex')

export async function wajibPintu() {
  if (!pintuTerbuka((await cookies()).get(KUE_PINTU)?.value)) notFound()
}

export async function sudahMasuk() {
  const kue = await cookies()
  const t = kue.get(KUE_SESI)?.value
  if (!t || !pintuTerbuka(kue.get(KUE_PINTU)?.value)) return false
  const r = await (await db()).execute({ sql: 'SELECT 1 FROM sesi WHERE kunci = ? AND habis > ?', args: [ringkas(t), Date.now()] })
  return r.rows.length > 0
}

/** Dipanggil di awal setiap halaman dan aksi admin. */
export async function wajibMasuk() {
  await wajibPintu()
  if (!(await sudahMasuk())) redirect('/admin/masuk')
}

export async function bukaSesi() {
  const t = randomBytes(32).toString('base64url')
  const c = await db()
  await c.execute({ sql: 'DELETE FROM sesi WHERE habis < ?', args: [Date.now()] })
  await c.execute({ sql: 'INSERT INTO sesi VALUES (?, ?)', args: [ringkas(t), Date.now() + 7 * HARI] })
  ;(await cookies()).set(KUE_SESI, t, { ...sifatKue, maxAge: (7 * HARI) / 1000 })
}

export async function tutupSesi(semua = false) {
  const kue = await cookies()
  const t = kue.get(KUE_SESI)?.value
  if (semua) await (await db()).execute('DELETE FROM sesi')
  else if (t) await (await db()).execute({ sql: 'DELETE FROM sesi WHERE kunci = ?', args: [ringkas(t)] })
  kue.set(KUE_SESI, '', { ...sifatKue, maxAge: 0 })
}

export async function sandiTersimpan() {
  const r = await (await db()).execute('SELECT sandi FROM akun WHERE id = 1')
  return r.rows[0] ? String(r.rows[0].sandi) : null
}

/**
 * Paling banyak 5 kali salah dalam 15 menit. Percobaan dicatat sebelum password diperiksa, dalam satu perintah,
 * jadi seribu kiriman serentak pun tetap dihitung satu per satu. Alamat pengirim sengaja tidak dipakai karena bisa dipalsukan.
 */
export async function bolehCoba() {
  const c = await db()
  await c.execute({ sql: 'DELETE FROM gagal WHERE waktu < ?', args: [Date.now() - JEDA] })
  const r = await c.execute({ sql: "INSERT INTO gagal SELECT '', ? WHERE (SELECT COUNT(*) FROM gagal) < 5", args: [Date.now()] })
  return r.rowsAffected > 0
}
export const lupakanGagal = async () => {
  await (await db()).execute('DELETE FROM gagal')
}
