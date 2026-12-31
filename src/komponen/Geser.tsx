'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Ikon } from './Ikon'
import { Magnet } from './Magnet'

/** Deretan yang berhenti pas di tiap kartu, digerakkan panah, jari, atau papan ketik. */
export function Geser({ children, label, nama }: { children: ReactNode; label: { sebelum: string; sesudah: string }; nama: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const [ujung, setUjung] = useState({ awal: true, akhir: true })

  useEffect(() => {
    const el = ref.current!
    const hitung = () => setUjung({ awal: el.scrollLeft < 8, akhir: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
    hitung()
    const amat = new ResizeObserver(hitung)
    amat.observe(el)
    ;[...el.children].forEach((x) => amat.observe(x))
    el.addEventListener('scroll', hitung, { passive: true })
    return () => { amat.disconnect(); el.removeEventListener('scroll', hitung) }
  }, [])

  const geser = (arah: number) => {
    const el = ref.current!
    const lebar = (el.children[0] as HTMLElement).offsetWidth
    const kali = Math.max(1, Math.floor(el.clientWidth / (lebar + 40)))
    el.scrollBy({ left: arah * kali * (lebar + 16), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  return (
    <div className="geser-bingkai">
      <ul className="geser" ref={ref} tabIndex={0} aria-label={nama}>{children}</ul>
      <div className="panah panah-kiri"><Magnet><button onClick={() => geser(-1)} disabled={ujung.awal} aria-label={label.sebelum}><Ikon nama="kiri" /></button></Magnet></div>
      <div className="panah panah-kanan"><Magnet><button onClick={() => geser(1)} disabled={ujung.akhir} aria-label={label.sesudah}><Ikon nama="kanan" /></button></Magnet></div>
    </div>
  )
}
