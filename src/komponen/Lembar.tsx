'use client'
import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'

/** Lembar yang naik dari bawah. Tutup dengan tombol, Esc, tekan di luar, atau tarik ke bawah. */
export function Lembar({ buka, tutup, judul, labelTutup, children }: { buka: boolean; tutup: () => void; judul: string; labelTutup: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const awal = useRef<number | null>(null)
  useEffect(() => {
    if (buka) ref.current?.showModal()
    else ref.current?.close()
  }, [buka])

  const geser = (y: number) => ref.current?.style.setProperty('--tarik', `${Math.max(0, y)}px`)
  const mulai = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    awal.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
    ref.current!.dataset.tarik = ''
  }
  const lepas = (e: PointerEvent<HTMLDivElement>) => {
    if (awal.current === null) return
    const jarak = e.clientY - awal.current
    awal.current = null
    delete ref.current!.dataset.tarik
    geser(0)
    if (jarak > 100) tutup()
  }
  return (
    <dialog ref={ref} className="lembar-bawah" aria-label={judul} onClose={tutup} onClick={(e) => e.target === e.currentTarget && tutup()}>
      <div className="lembar-isi">
        <div className="pegangan" onPointerDown={mulai} onPointerMove={(e) => awal.current !== null && geser(e.clientY - awal.current)} onPointerUp={lepas} onPointerCancel={lepas}>
          <span aria-hidden />
          <button onClick={tutup}>{labelTutup}</button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
