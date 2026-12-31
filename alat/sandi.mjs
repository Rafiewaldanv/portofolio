// Lupa password, atau membuat akun untuk database daring: npm run sandi
import { createInterface } from 'node:readline/promises'
import { createClient } from '@libsql/client'
import { buatSandi } from '../src/lib/sandi.ts'

const tanya = createInterface({ input: process.stdin, output: process.stdout })
const sandi = await tanya.question('Password baru (minimal 12): ')
tanya.close()
if (sandi.length < 12 || sandi.length > 200) throw new Error('Password minimal 12 huruf atau angka.')
const c = createClient({ url: process.env.TURSO_DATABASE_URL || 'file:data/porto.db', authToken: process.env.TURSO_AUTH_TOKEN })
await c.execute('CREATE TABLE IF NOT EXISTS akun (id INTEGER PRIMARY KEY CHECK (id = 1), sandi TEXT NOT NULL)')
await c.execute('CREATE TABLE IF NOT EXISTS sesi (kunci TEXT PRIMARY KEY, habis INTEGER NOT NULL)')
await c.execute({ sql: 'INSERT INTO akun VALUES (1, ?) ON CONFLICT (id) DO UPDATE SET sandi = excluded.sandi', args: [await buatSandi(sandi)] })
await c.execute('DELETE FROM sesi')
console.log('Password tersimpan. Semua perangkat harus masuk lagi.')
