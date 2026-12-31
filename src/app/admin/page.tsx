import { wajibMasuk } from '@/lib/akun'
import { ambilDraf, ambilTerbit } from '@/lib/data'
import { Admin } from './Admin'

export default async function Halaman() {
  await wajibMasuk()
  const [draf, terbit] = await Promise.all([ambilDraf(), ambilTerbit()])
  return <Admin awal={draf.data} rev={draf.rev} waktuDraf={draf.waktu} waktuTerbit={terbit.waktu} />
}
