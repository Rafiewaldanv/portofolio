'use client'
import { useRef, type PointerEvent, type ReactNode } from 'react'

/** Isi tertarik ke arah kursor. Gerak dikurangi dan layar sentuh diurus di gaya.css. */
export function Magnet({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const geser = (x: number, y: number) => {
    ref.current?.style.setProperty('--x', `${x}px`)
    ref.current?.style.setProperty('--y', `${y}px`)
  }
  const gerak = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.pointerType !== 'mouse') return
    const k = e.currentTarget.getBoundingClientRect()
    geser((e.clientX - k.left - k.width / 2) * 0.2, (e.clientY - k.top - k.height / 2) * 0.3)
  }
  return <span ref={ref} className="magnet" onPointerMove={gerak} onPointerLeave={() => geser(0, 0)}><span>{children}</span></span>
}
