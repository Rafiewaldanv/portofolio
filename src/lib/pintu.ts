import { createHmac, timingSafeEqual } from 'node:crypto'

/** Tanpa ADMIN_KUNCI yang cukup panjang, admin tertutup untuk semua orang. */
const kunci = process.env.ADMIN_KUNCI ?? ''
const siap = kunci.length >= 32
const segel = (t: string) => createHmac('sha256', kunci || 'kosong').update(t).digest()

export const daring = !!process.env.TURSO_DATABASE_URL && !process.env.TURSO_DATABASE_URL.startsWith('file:')
// Awalan __Host- membuat browser menolak kue yang dipasang dari subdomain lain atau lewat http.
export const KUE_PINTU = daring ? '__Host-pintu' : 'pintu'
export const KUE_SESI = daring ? '__Host-sesi' : 'sesi'
export const sifatKue = { httpOnly: true, sameSite: 'strict', secure: daring, path: '/' } as const

export const kunciBenar = (t: string) => siap && timingSafeEqual(segel(t), segel(kunci))
/** Isi kue ikut berubah saat ADMIN_KUNCI diganti, jadi semua perangkat lama langsung ditolak. */
export const tandaPintu = () => segel('perangkat').toString('base64url')
export const pintuTerbuka = (kue?: string) => siap && !!kue && timingSafeEqual(segel(kue), segel(tandaPintu()))
