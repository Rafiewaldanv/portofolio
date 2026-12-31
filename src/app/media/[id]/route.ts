import { db } from '@/lib/db'

/** Nama berkas berasal dari isinya, jadi boleh disimpan browser selamanya. */
export async function GET(minta: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[0-9a-f]{24}\.(webp|mp4|webm)$/.test(id)) return new Response('Tidak ada', { status: 404 })
  const r = await (await db()).execute({ sql: 'SELECT jenis, isi FROM media WHERE id = ?', args: [id] })
  if (!r.rows[0]) return new Response('Tidak ada', { status: 404 })
  const isi = new Uint8Array(r.rows[0].isi as ArrayBuffer)
  const kepala: Record<string, string> = {
    'Content-Type': String(r.rows[0].jenis),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Accept-Ranges': 'bytes',
  }
  // Safari hanya memutar video yang bisa diminta sepotong-sepotong.
  const p = /^bytes=(\d+)-(\d*)$/.exec(minta.headers.get('range') ?? '')
  if (!p) return new Response(isi, { headers: kepala })
  const awal = Number(p[1]), akhir = Math.min(p[2] ? Number(p[2]) : Infinity, isi.length - 1)
  if (awal > akhir) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${isi.length}` } })
  return new Response(isi.subarray(awal, akhir + 1), { status: 206, headers: { ...kepala, 'Content-Range': `bytes ${awal}-${akhir}/${isi.length}` } })
}
