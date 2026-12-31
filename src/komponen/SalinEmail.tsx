'use client'
import { useState } from 'react'
import { Ikon } from './Ikon'

export function SalinEmail({ email, salin, tersalin }: { email: string; salin: string; tersalin: string }) {
  const [sudah, setSudah] = useState(false)
  const klik = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setSudah(true)
      setTimeout(() => setSudah(false), 2500)
    } catch {
      location.href = `mailto:${email}`
    }
  }
  return <button className="tautan salin" onClick={klik}><Ikon nama={sudah ? 'centang' : 'salin'} /><span aria-live="polite">{sudah ? tersalin : salin}</span></button>
}
