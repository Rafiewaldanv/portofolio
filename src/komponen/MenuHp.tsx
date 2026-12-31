'use client'
import { useState } from 'react'
import { Lembar } from './Lembar'

export function MenuHp({ label, tutup, tautan }: { label: string; tutup: string; tautan: [nama: string, alamat: string][] }) {
  const [buka, setBuka] = useState(false)
  return (
    <>
      <button className="menu-hp" aria-haspopup="dialog" onClick={() => setBuka(true)}>{label}</button>
      <Lembar buka={buka} tutup={() => setBuka(false)} judul={label} labelTutup={tutup}>
        <ul className="menu-isi">{tautan.map(([nama, alamat]) => <li key={nama}><a href={alamat} onClick={() => setBuka(false)}>{nama}</a></li>)}</ul>
      </Lembar>
    </>
  )
}
