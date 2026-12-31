import 'server-only'
import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createClient, type Client } from '@libsql/client'

// shortcut: tanpa Turso, Vercel memakai database sementara yang kosong. Isi TURSO_DATABASE_URL sebelum admin dibuka daring.
const alamat = process.env.TURSO_DATABASE_URL || (process.env.VERCEL ? `file:${tmpdir()}/porto.db` : 'file:data/porto.db')
const dbLokal = alamat.startsWith('file:')

const tabel = [
  'CREATE TABLE IF NOT EXISTS draf (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL, rev INTEGER NOT NULL, waktu INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS terbit (id INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL, waktu INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, jenis TEXT NOT NULL, isi BLOB NOT NULL, waktu INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS akun (id INTEGER PRIMARY KEY CHECK (id = 1), sandi TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS sesi (kunci TEXT PRIMARY KEY, habis INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS gagal (asal TEXT NOT NULL, waktu INTEGER NOT NULL)',
]

let siap: Promise<Client> | undefined

/** Satu sambungan untuk seluruh server. Tabel dibuat saat pertama dipakai. */
export const db = () =>
  (siap ??= (async () => {
    if (dbLokal) mkdirSync('data', { recursive: true })
    const c = createClient({ url: alamat, authToken: process.env.TURSO_AUTH_TOKEN })
    if (dbLokal) await c.execute('PRAGMA busy_timeout = 5000')
    for (const t of tabel) await c.execute(t)
    return c
  })().catch((e) => {
    siap = undefined
    throw e
  }))
