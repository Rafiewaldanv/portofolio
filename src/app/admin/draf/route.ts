import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { wajibMasuk, wajibPintu } from '@/lib/akun'

/** /admin/draf menyalakan mode draf, /admin/draf?mati mematikannya. */
export async function GET(minta: Request) {
  await wajibPintu()
  const mode = await draftMode()
  if (new URL(minta.url).searchParams.has('mati')) mode.disable()
  else {
    await wajibMasuk()
    mode.enable()
  }
  redirect('/id')
}
