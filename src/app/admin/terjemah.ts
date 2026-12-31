import type { Data, T } from '@/lib/isi'

type Penerjemah = { translate: (s: string) => Promise<string> }
type Api = { availability: (o: object) => Promise<string>; create: (o: object) => Promise<Penerjemah> }

const arah = { sourceLanguage: 'id', targetLanguage: 'en' }
let alat: Promise<Penerjemah> | undefined

/** Penerjemah bawaan Chrome dan Edge di laptop. Teksnya tidak keluar dari perangkat. */
async function siapkan() {
  const api = (globalThis as { Translator?: Api }).Translator
  if (!api || (await api.availability(arah)) === 'unavailable') return null
  return (alat ??= api.create(arah).catch((e) => { alat = undefined; throw e }))
}

const telusur = (v: unknown, f: (t: T) => void) => {
  if (!v || typeof v !== 'object') return
  if ('id' in v && 'en' in v) f(v as T)
  else Object.values(v).forEach((w) => telusur(w, f))
}

export const menunggu = (d: Data) => {
  const s = new Set<string>()
  telusur(d, (t) => { if (t.basi) s.add(t.id) })
  return [...s]
}

/** Mengembalikan null kalau browser ini tidak punya penerjemah. */
export async function terjemahkan(teks: string[]) {
  const a = await siapkan()
  if (!a) return null
  const hasil = new Map<string, string>()
  for (const s of teks) {
    // Baris kosong dan awalan tetap di tempatnya.
    const baris = await Promise.all(s.split('\n').map((b) => (b.trim() ? a.translate(b) : b)))
    const en = baris.join('\n')
    // Penerjemah kadang mengecilkan huruf pertama.
    hasil.set(s, /^\p{Lu}/u.test(s) ? en.charAt(0).toUpperCase() + en.slice(1) : en)
  }
  return hasil
}

/** Teks yang sudah diubah lagi selama diterjemahkan dilewati, dan menunggu giliran berikutnya. */
export const pasang = (d: Data, hasil: Map<string, string>) => {
  const b = structuredClone(d)
  telusur(b, (t) => {
    if (!t.basi || !hasil.has(t.id)) return
    t.en = hasil.get(t.id)!
    delete t.basi
  })
  return b
}
