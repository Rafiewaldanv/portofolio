'use client'
import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

/** Kerangka berkilau tampil sampai gambarnya selesai dimuat. */
export function Gambar({ className = '', ...sisa }: ImageProps) {
  const [siap, setSiap] = useState(false)
  return <Image quality={90} {...sisa} className={`${className} ${siap ? '' : 'rangka'}`} onLoad={() => setSiap(true)} onError={() => setSiap(true)} />
}
