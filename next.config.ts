import type { NextConfig } from 'next'
import { csp } from './src/lib/kepala'

const config: NextConfig = {
  poweredByHeader: false,
  redirects: async () => [{ source: '/', destination: '/id', permanent: false }],
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      ],
    },
    // Selain alamat ini, CSP dipasang di src/proxy.ts. /media memasang miliknya sendiri.
    { source: '/:awal(id|en|_next|karya|template|foto|profil)/:sisa*', headers: [{ key: 'Content-Security-Policy', value: csp() }] },
  ],
  images: { qualities: [90], localPatterns: ['karya', 'template', 'foto', 'profil', 'media'].map((f) => ({ pathname: `/${f}/**`, search: '' })) },
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  serverExternalPackages: ['@libsql/client', 'libsql'],
}
export default config
