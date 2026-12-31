import { redirect } from 'next/navigation'
import { sudahMasuk, wajibPintu } from '@/lib/akun'
import { masuk } from '../aksi'
import { FormSandi } from '../FormSandi'

export default async function Masuk() {
  await wajibPintu()
  if (await sudahMasuk()) redirect('/admin')
  return (
    <main className="gerbang">
      <h1>Masuk admin</h1>
      <FormSandi aksi={masuk} tombol="Masuk" kolom={[['sandi', 'Password', 'current-password']]} />
      <a href="/id">Kembali ke situs</a>
    </main>
  )
}
