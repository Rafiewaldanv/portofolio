import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const olah = (sandi: string, garam: string) =>
  new Promise<Buffer>((ok, gagal) => scrypt(sandi.normalize('NFKC'), garam, 64, { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 27 }, (e, k) => (e ? gagal(e) : ok(k))))

export const buatSandi = async (sandi: string) => {
  const garam = randomBytes(16).toString('hex')
  return `${garam}:${(await olah(sandi, garam)).toString('hex')}`
}
export const cocokSandi = async (sandi: string, simpanan: string) => {
  if (sandi.length > 200) return false
  const [garam, kunci] = simpanan.split(':')
  return timingSafeEqual(await olah(sandi, garam), Buffer.from(kunci, 'hex'))
}
