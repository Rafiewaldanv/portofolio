'use client'
import { useActionState, useState } from 'react'
import type { Hasil } from './aksi'

export function FormSandi({ aksi, tombol, kolom }: { aksi: (h: Hasil, f: FormData) => Promise<Hasil>; tombol: string; kolom: [nama: string, label: string, isi: string][] }) {
  const [hasil, kirim, sibuk] = useActionState(aksi, {})
  const [lihat, setLihat] = useState(false)
  return (
    <form action={kirim} className="tumpuk">
      {/* Membantu pengelola password mengenali akunnya. */}
      <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
      {kolom.map(([nama, label, isi]) => (
        <label className="kolom" key={nama}>
          <span>{label}</span>
          <input name={nama} type={lihat ? 'text' : 'password'} autoComplete={isi} required aria-describedby="hasil-sandi" />
        </label>
      ))}
      <label className="centang"><input type="checkbox" checked={lihat} onChange={(e) => setLihat(e.target.checked)} />Tampilkan password</label>
      <p id="hasil-sandi" role="status" className={hasil.galat ? 'galat' : 'kabar'}>{hasil.galat ?? hasil.kabar}</p>
      <button className="utama" disabled={sibuk}>{sibuk ? 'Sebentar' : tombol}</button>
    </form>
  )
}
