export const bahasa = ['id', 'en'] as const
export type Bahasa = (typeof bahasa)[number]

/** Teks dua bahasa. Bila `en` kosong, halaman Inggris memakai `id`. */
/** `basi`: Inggris masih salinan Indonesia dan menunggu diterjemahkan. `tangan`: Inggris diubah sendiri, jadi tidak ikut Indonesia lagi. */
export type T = { id: string; en: string; basi?: true; tangan?: true }
export type Gambar = { src: string; alt: T; w: number; h: number }
export type Butir = { judul: T; isi: T }
export type Jenis = 'web' | 'sistem' | 'ai'
export type Tempat = 'sorotan' | 'utama' | 'lainnya'
export type Proyek = {
  slug: string
  nama: string
  jenis: Jenis
  tempat: Tempat
  tampil: boolean
  kalimat: T
  /** Dibaca di lembar bawah, untuk proyek yang belum punya cerita lengkap. */
  ringkas: T
  waktu: T
  tek: string
  kode: string
  situs: string
  video: string
  sampul: Gambar
  /** Keterangan jujur tentang gambarnya: tampilan asli, data contoh, atau ilustrasi. */
  catatan: T
  masalah: T
  alur: T[]
  bangun: Butir[]
  galeri: Gambar[]
  batas: T
  fakta: { angka: string; ket: T }[]
}
export type Data = {
  profil: { nama: string; foto: Gambar; pembuka: T; perkenalan: T; judulHalaman: T; ringkasan: T }
  kontak: { email: string; wa: string; linkedin: string; instagram: string; github: string; ajakan: T; ajakanIsi: T }
  proyek: Proyek[]
  jejak: { judul: T; daftar: { waktu: T; judul: T; isi: T; gambar: Gambar }[] }
  tentang: { judul: T; isi: T[]; fakta: Butir[] }
}

/** Bentuk yang sama, tetapi setiap T sudah menjadi satu teks. */
export type Satu<X> = X extends T ? string : X extends (infer U)[] ? Satu<U>[] : X extends object ? { [K in keyof X]: Satu<X[K]> } : X

export function satuBahasa<X>(x: X, lang: Bahasa): Satu<X> {
  const jalan = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(jalan)
    if (!v || typeof v !== 'object') return v
    if ('id' in v && 'en' in v) return (v as T)[lang].trim() || (v as T).id
    return Object.fromEntries(Object.entries(v).map(([k, w]) => [k, jalan(w)]))
  }
  return jalan(x) as Satu<X>
}

export type Isi = Satu<Data>
export type Karya = Satu<Proyek>

/** Halaman cerita ada setelah bagian "Masalahnya" diisi. */
export const punyaCerita = (p: { masalah: string }) => p.masalah.trim() !== ''

/** Batas beranda, supaya proyek baru tidak membuat halaman terus memanjang. */
export const BATAS = { utama: 5, geser: 6, semua: 9 }

export function susunan(proyek: Karya[]) {
  const sorotan = proyek.find((p) => p.tempat === 'sorotan')
  const sisa = proyek.filter((p) => p !== sorotan)
  const utama = sisa.filter((p) => p.tempat !== 'lainnya').slice(0, BATAS.utama)
  const lainnya = sisa.filter((p) => !utama.includes(p))
  return { sorotan, utama, lainnya: lainnya.slice(0, BATAS.geser) }
}
