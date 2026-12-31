import { randomBytes } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { csp } from '@/lib/kepala'
import { KUE_PINTU, kunciBenar, pintuTerbuka, sifatKue, tandaPintu } from '@/lib/pintu'

/**
 * Pintu pertama. Orang tanpa kunci mendapat 404 biasa, seolah admin tidak ada.
 * Ini bukan satu-satunya penjaga: setiap halaman dan aksi admin memeriksa ulang di lib/akun.ts.
 */
export function proxy(minta: NextRequest) {
  const jalur = minta.nextUrl.pathname
  const admin = /^\/admin(\/|$)/.test(jalur)

  if (admin && kunciBenar(jalur.slice('/admin/'.length))) {
    const jawab = NextResponse.redirect(new URL('/admin', minta.url), 303)
    jawab.cookies.set(KUE_PINTU, tandaPintu(), { ...sifatKue, maxAge: 180 * 86_400 })
    jawab.headers.set('Cache-Control', 'no-store')
    return jawab
  }
  // Admin tanpa kunci dan alamat yang memang tidak ada lewat jalan yang sama, jadi jawabannya tidak bisa dibedakan.
  if (!admin || !pintuTerbuka(minta.cookies.get(KUE_PINTU)?.value)) {
    if (minta.method !== 'GET' && minta.method !== 'HEAD') return new NextResponse(null, { status: 405, headers: { Allow: 'GET, HEAD', 'Content-Security-Policy': csp() } })
    // Tujuannya harus di luar matcher di bawah. Kalau tidak, proxy memanggil dirinya sendiri tanpa henti.
    return NextResponse.rewrite(new URL('/id/tidak-ada', minta.url), { headers: { 'Content-Security-Policy': csp() } })
  }

  const isi = csp(randomBytes(16).toString('base64'))
  const kepala = new Headers(minta.headers)
  kepala.set('Content-Security-Policy', isi)
  const jawab = NextResponse.next({ request: { headers: kepala } })
  jawab.headers.set('Content-Security-Policy', isi)
  jawab.headers.set('X-Robots-Tag', 'noindex, nofollow')
  jawab.headers.set('Cache-Control', 'private, no-store')
  return jawab
}

// Yang lewat sini: semua alamat di luar halaman umum dan berkasnya, alamat dengan tanda %, dan kiriman data ke halaman umum.
export const config = {
  matcher: [
    '/((?!(?:id|en|_next|karya|template|foto|profil|media)(?:/|$)|icon\\.svg$|$).*)',
    '/(.*%.*)',
    { source: '/:path*', has: [{ type: 'header', key: 'content-type' }] },
    { source: '/:path*', has: [{ type: 'header', key: 'next-action' }] },
  ],
}
