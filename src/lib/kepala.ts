const uji = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''

/** Halaman umum disimpan jadi, sehingga tidak bisa memakai nonce. Admin memakai nonce baru di setiap permintaan. */
export const csp = (nonce?: string) =>
  [
    "default-src 'self'",
    `script-src 'self' ${nonce ? `'nonce-${nonce}' 'strict-dynamic'` : "'unsafe-inline'"}${uji}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    `connect-src 'self'${nonce ? ' https://api.github.com' : ''}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
