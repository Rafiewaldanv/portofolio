// Menampilkan tautan admin, atau membuat kunci baru: npm run pintu -- --baru
// Untuk situs online: npm run pintu:daring. Kuncinya disimpan terpisah di .env.daring.
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const daring = process.argv.includes('--daring')
const berkas = daring ? '.env.daring' : '.env.local'
const isi = existsSync(berkas) ? readFileSync(berkas, 'utf8') : ''
let kunci = /^ADMIN_KUNCI=(.+)$/m.exec(isi)?.[1].trim()
if (!kunci || process.argv.includes('--baru')) {
  kunci = randomBytes(32).toString('base64url')
  writeFileSync(berkas, `${isi.replace(/^ADMIN_KUNCI=.*\r?\n?/m, '').trimEnd()}\nADMIN_KUNCI=${kunci}\n`)
  console.log('Kunci baru dibuat. Perangkat lama ditolak setelah server dijalankan ulang.')
}
if (daring) console.log(`Isi ADMIN_KUNCI di Vercel dengan:\n${kunci}\n\nSetelah deploy ulang, buka sekali di perangkatmu, jangan dibagikan:\nhttps://ALAMAT-SITUSMU/admin/${kunci}`)
else console.log(`Buka sekali di perangkatmu, jangan dibagikan:\nhttp://localhost:3210/admin/${kunci}`)
