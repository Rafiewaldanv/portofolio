import 'server-only'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { db } from './db'

const LEBAR = 400
const TEPI = 40
const jadi = new Map<string, Promise<string | null>>()

async function berkas(src: string) {
  if (!src.startsWith('/media/')) return readFile(path.join(process.cwd(), 'public', 'profil', path.basename(src)))
  const r = await (await db()).execute({ sql: 'SELECT isi FROM media WHERE id = ?', args: [path.basename(src)] })
  return Buffer.from(r.rows[0].isi as ArrayBuffer)
}

/** Menelusuri tepi badan dari foto tanpa latar. Hasilnya jalur SVG selebar 400, atau null kalau fotonya masih berlatar. */
async function telusuri(src: string) {
  const foto = sharp(await berkas(src))
  if (!(await foto.metadata()).hasAlpha || (await foto.stats()).isOpaque) return null
  const kecil = await foto.resize({ width: LEBAR }).ensureAlpha().extractChannel(3).png().toBuffer({ resolveWithObject: true })
  const T = kecil.info.height + TEPI, L = LEBAR + 2 * TEPI
  // Bentuknya digemukkan dengan blur, jadi garis berjarak dari badan dan lekuk kecil rambut menjadi halus.
  // Bawahnya disambung dari baris sedikit di atas tepi, supaya garis lurus keluar dan sisa potongan foto tidak ikut.
  const utuh = await sharp(kecil.data).extract({ left: 0, top: 0, width: LEBAR, height: kecil.info.height - 8 }).png().toBuffer()
  const samping = await sharp(utuh).extend({ top: TEPI, left: TEPI, right: TEPI, background: '#000' }).png().toBuffer()
  const rata = await sharp(samping).extend({ bottom: TEPI + 8, extendWith: 'copy' }).toColourspace('b-w').png().toBuffer()
  const a = await sharp(rata).blur(9).extractChannel(0).raw().toBuffer()
  const isi = (x: number, y: number) => x >= 0 && y >= 0 && x < L && y < T && a[y * L + x] > 32

  // Hanya bentuk terbesar yang dipakai, supaya bintik sisa penghapusan latar tidak ikut bergaris.
  const milik = new Int32Array(L * T)
  let besar = 0, nomor = 0, mulai = -1
  for (let i = 0, n = 0; i < L * T; i++) {
    if (milik[i] || !isi(i % L, (i / L) | 0)) continue
    const antre = [i]
    milik[i] = ++n
    for (let k = 0; k < antre.length; k++) {
      const x = antre[k] % L, y = (antre[k] / L) | 0
      for (const [u, v] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (isi(u, v) && !milik[v * L + u]) { milik[v * L + u] = n; antre.push(v * L + u) }
    }
    if (antre.length > besar) { besar = antre.length; nomor = n; mulai = i }
  }
  if (besar < L * T * 0.03) return null
  const ada = (x: number, y: number) => x >= 0 && y >= 0 && x < L && y < T && milik[y * L + x] === nomor

  // Berjalan di sela titik dengan badan selalu di kanan, searah jarum jam, sampai kembali ke awal.
  const titik: [number, number][] = []
  const X0 = mulai % L, Y0 = (mulai / L) | 0
  let x = X0, y = Y0, dx = 1, dy = 0
  do {
    titik.push([x, y])
    x += dx
    y += dy
    const kiri = ada(x + (dx + dy - 1) / 2, y + (dy - dx - 1) / 2), kanan = ada(x + (dx - dy - 1) / 2, y + (dy + dx - 1) / 2)
    if (kiri) [dx, dy] = [dy, -dx]
    else if (!kanan) [dx, dy] = [-dy, dx]
  } while ((x !== X0 || y !== Y0) && titik.length < 4 * L * T)

  // Sisi bawah dibuang, jadi garisnya terbuka dari kiri bawah ke kanan bawah.
  const bawah = titik.findIndex((t) => t[1] >= T - 1)
  const buka = (bawah < 0 ? titik : [...titik.slice(bawah), ...titik.slice(0, bawah)]).filter((t) => t[1] < T - 1)
  const halus = buka.map((_, i) => {
    const r = Math.min(7, i, buka.length - 1 - i)
    let u = 0, v = 0
    for (let k = i - r; k <= i + r; k++) { u += buka[k][0]; v += buka[k][1] }
    return [u / (2 * r + 1) - TEPI, v / (2 * r + 1) - TEPI]
  })
  return halus.filter((_, i) => i % 5 === 0 || i === halus.length - 1).map(([u, v], i) => `${i ? 'L' : 'M'}${u.toFixed(1)} ${v.toFixed(1)}`).join('')
}

/** Garis hanya hiasan: kalau gagal dibuat, halaman tetap tampil tanpa garis. */
export const garisFoto = (src: string) => {
  if (!jadi.has(src)) jadi.set(src, telusuri(src).catch((e) => { console.error('Garis foto gagal dibuat', e); jadi.delete(src); return null }))
  return jadi.get(src)!
}
