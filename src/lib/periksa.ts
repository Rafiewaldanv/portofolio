import type { Data } from './isi'

export type Masalah = { menu: 'proyek' | 'profil' | 'jejak' | 'tentang' | 'kontak'; slug?: string; pesan: string }

export const jadikanSlug = (nama: string) =>
  nama.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)

export const tautanAman = (t: string) => {
  if (!t) return true
  try { return new URL(t).protocol === 'https:' } catch { return false }
}

const berkasAman = (s: string) => /^\/(karya|template|foto|profil|media)\/[\w-]+\.(webp|mp4|webm)$/.test(s)

/** Dijalankan sebelum terbit. Daftar kosong berarti isinya layak dilihat orang. */
export function periksaData(d: Data): Masalah[] {
  const m: Masalah[] = []
  if (!d.profil.nama.trim()) m.push({ menu: 'profil', pesan: 'Nama masih kosong.' })
  if (!d.profil.pembuka.id.trim()) m.push({ menu: 'profil', pesan: 'Kalimat pembuka masih kosong.' })
  if (!berkasAman(d.profil.foto.src)) m.push({ menu: 'profil', pesan: 'Foto profil belum ada.' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.kontak.email)) m.push({ menu: 'kontak', pesan: 'Alamat email belum benar. Contoh: nama@gmail.com' })
  if (d.kontak.wa && !/^\d{9,15}$/.test(d.kontak.wa)) m.push({ menu: 'kontak', pesan: 'Nomor WhatsApp hanya boleh angka, diawali kode negara. Contoh: 6281234567890' })
  for (const k of ['linkedin', 'instagram', 'github'] as const) if (!tautanAman(d.kontak[k])) m.push({ menu: 'kontak', pesan: `Tautan ${k} harus diawali https://` })

  const slug = new Set<string>()
  for (const p of d.proyek) {
    const nama = p.nama.trim() || 'Proyek tanpa nama'
    const catat = (pesan: string) => m.push({ menu: 'proyek', slug: p.slug, pesan: `${nama}: ${pesan}` })
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) || slug.has(p.slug)) catat('alamat halamannya bentrok dengan proyek lain.')
    slug.add(p.slug)
    if (!tautanAman(p.kode)) catat('tautan kode harus diawali https://')
    if (!tautanAman(p.situs)) catat('tautan situs harus diawali https://')
    for (const s of [p.sampul.src, p.video, ...p.galeri.map((g) => g.src)]) if (s && !berkasAman(s)) catat('ada gambar atau video yang tidak dikenal.')
    if (!p.tampil) continue
    if (!p.nama.trim()) catat('namanya masih kosong.')
    if (!p.sampul.src) catat('belum punya gambar sampul.')
    if (!p.kalimat.id.trim()) catat('kalimat singkatnya masih kosong.')
  }
  for (const x of d.jejak.daftar) if (!x.judul.id.trim() || !berkasAman(x.gambar.src)) m.push({ menu: 'jejak', pesan: `Cerita "${x.judul.id || x.waktu.id || 'baru'}" butuh judul dan gambar.` })
  return m
}
