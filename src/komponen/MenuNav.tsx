'use client'
import { useEffect, useRef, useState } from 'react'

/** Garis tipis meluncur ke menu dari bagian yang sedang dibaca. */
export function MenuNav({ tautan, tetap }: { tautan: [nama: string, alamat: string][]; tetap?: number }) {
  const [aktif, setAktif] = useState(tetap ?? -1)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (tetap !== undefined) return
    const bagian = tautan.map(([, a]) => document.getElementById(a.split('#')[1]))
    const hitung = () => {
      const batas = innerHeight * 0.42
      // Kaki halaman lebih pendek dari layar, jadi ujung gulungan selalu berarti Kontak.
      const ujung = scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      setAktif(ujung ? bagian.length - 1 : bagian.findLastIndex((b) => b && b.getBoundingClientRect().top <= batas))
    }
    hitung()
    addEventListener('scroll', hitung, { passive: true })
    addEventListener('resize', hitung)
    return () => { removeEventListener('scroll', hitung); removeEventListener('resize', hitung) }
  }, [tautan, tetap])

  useEffect(() => {
    const pasang = () => {
      const el = ref.current!, a = el.children[aktif] as HTMLElement | undefined
      if (a) { el.style.setProperty('--kiri', `${a.offsetLeft + 8}px`); el.style.setProperty('--lebar', `${a.offsetWidth - 16}`) }
      el.style.setProperty('--ada', a ? '1' : '0')
    }
    pasang()
    document.fonts.ready.then(pasang)
    addEventListener('resize', pasang)
    return () => removeEventListener('resize', pasang)
  }, [aktif])

  return (
    <span className="menu-nav lebar-saja" ref={ref}>
      {tautan.map(([nama, alamat], i) => <a key={nama} href={alamat} aria-current={i === aktif ? (tetap === undefined ? 'location' : 'page') : undefined}>{nama}</a>)}
    </span>
  )
}
