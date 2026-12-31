'use client'
import { useEffect, useRef, useState } from 'react'

/** Rekaman berjalan hanya saat terlihat. Tombolnya muncul bila `label` diisi. */
export function Rekaman({ src, poster, label }: { src: string; poster: string; label?: { jeda: string; putar: string } }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [jalan, setJalan] = useState(false)
  const [siap, setSiap] = useState(false)
  const dihentikan = useRef(false)

  useEffect(() => {
    const v = ref.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const amat = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !dihentikan.current) v.play().catch(() => {})
      else v.pause()
    }, { threshold: 0.25 })
    amat.observe(v)
    return () => amat.disconnect()
  }, [])

  const tekan = () => {
    const v = ref.current!
    dihentikan.current = !v.paused
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }
  return (
    <>
      <video ref={ref} src={src} poster={poster} width={1280} height={800} muted playsInline loop preload="none" aria-hidden className={siap ? undefined : 'rangka'} onPlay={() => { setJalan(true); setSiap(true) }} onPause={() => setJalan(false)} />
      {label && (
        <button className="kendali" onClick={tekan} aria-label={jalan ? label.jeda : label.putar}>
          <svg viewBox="0 0 16 16" aria-hidden>{jalan ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}</svg>
        </button>
      )}
    </>
  )
}
