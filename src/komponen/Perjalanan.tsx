'use client'
import { useEffect, useRef, useState } from 'react'
import type { Isi } from '@/lib/isi'
import { Gambar } from './Gambar'

/** Gambar di samping mengikuti cerita yang sedang dibaca. */
export function Perjalanan({ t }: { t: Isi['jejak'] }) {
  const [aktif, setAktif] = useState(0)
  const ref = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const amat = new IntersectionObserver(
      (e) => e.forEach((x) => x.isIntersecting && setAktif(Number((x.target as HTMLElement).dataset.i))),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ref.current?.querySelectorAll('li').forEach((x) => amat.observe(x))
    return () => amat.disconnect()
  }, [])
  return (
    <section className="jejak" id="perjalanan">
      <div className="jejak-samping">
        <h2>{t.judul}</h2>
        <div className="jejak-gambar" aria-hidden>
          {t.daftar.map((x, i) => <Gambar key={x.waktu} src={x.gambar.src} alt="" fill sizes="(max-width: 900px) 1px, 42vw" data-aktif={i === aktif || undefined} />)}
        </div>
      </div>
      <ol ref={ref}>
        {t.daftar.map((x, i) => (
          <li key={x.waktu} data-i={i} data-aktif={i === aktif || undefined}>
            <p className="waktu">{x.waktu}</p>
            <h3>{x.judul}</h3>
            <p>{x.isi}</p>
            <Gambar className="jejak-kecil" src={x.gambar.src} alt={x.gambar.alt} width={1440} height={900} sizes="(max-width: 900px) 92vw, 1px" />
          </li>
        ))}
      </ol>
    </section>
  )
}
