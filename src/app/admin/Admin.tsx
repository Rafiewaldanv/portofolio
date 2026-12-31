'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Bahasa, Data } from '@/lib/isi'
import { tautanAman, type Masalah } from '@/lib/periksa'
import { ambilVersi, gantiSandi, keluar, riwayat, simpanDraf, terbitkan } from './aksi'
import { FormSandi } from './FormSandi'
import { BahasaEdit, Daftar, kosong, KolomGambar, Tanya, Teks, TeksT } from './kolom'
import { DaftarProyek } from './Proyek'
import { menunggu, pasang, terjemahkan } from './terjemah'

const MENU = { proyek: 'Proyek', profil: 'Profil', jejak: 'Perjalanan', tentang: 'Tentang', kontak: 'Kontak', riwayat: 'Riwayat', keamanan: 'Keamanan' }
type Menu = keyof typeof MENU
type Ubah = (f: (d: Data) => void) => void
const jam = (w: number) => new Date(w).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
const tanggal = (w: number) => new Date(w).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })

export function Admin({ awal, rev, waktuDraf, waktuTerbit }: { awal: Data; rev: number; waktuDraf: number; waktuTerbit: number }) {
  const [data, setData] = useState(awal)
  const [menu, setMenu] = useState<Menu>('proyek')
  const [slug, setSlug] = useState<string | null>(null)
  const [lang, setLang] = useState<Bahasa>('id')
  const [simpan, setSimpan] = useState<{ status: 'diam' | 'menyimpan' | 'gagal'; pesan?: string; waktu: number }>({ status: 'diam', waktu: waktuDraf })
  const [terbit, setTerbit] = useState(waktuTerbit)
  const [masalah, setMasalah] = useState<Masalah[]>([])
  const [kabar, setKabar] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const [terjemah, setTerjemah] = useState<'diam' | 'jalan' | 'gagal' | 'tidakAda'>('diam')

  const kini = useRef(awal)
  const tersimpan = useRef(awal)
  const nomor = useRef(rev)
  const antre = useRef<Promise<boolean>>(Promise.resolve(true))

  /** Penyimpanan berjalan satu per satu, supaya nomor revisi tidak saling mendahului. */
  const kirim = useCallback(() => (antre.current = antre.current.then(async () => {
    const isi = kini.current
    if (isi === tersimpan.current) return true
    setSimpan((s) => ({ ...s, status: 'menyimpan' }))
    try {
      const h = await simpanDraf(isi, nomor.current)
      if ('galat' in h) { setSimpan((s) => ({ ...s, status: 'gagal', pesan: h.galat })); return false }
      nomor.current = h.rev
      tersimpan.current = isi
      setSimpan({ status: kini.current === isi ? 'diam' : 'menyimpan', waktu: h.waktu })
      return true
    } catch {
      setSimpan((s) => ({ ...s, status: 'gagal', pesan: 'Belum tersimpan karena sambungan terputus.' }))
      return false
    }
  })), [])

  useEffect(() => {
    kini.current = data
    if (data === tersimpan.current) return
    setSimpan((s) => ({ ...s, status: 'menyimpan' }))
    const t = setTimeout(kirim, 800)
    return () => clearTimeout(t)
  }, [data, kirim])

  const kerja = useRef<Promise<void> | null>(null)
  /** Mengisi teks Inggris untuk semua teks Indonesia yang baru berubah. */
  const isiInggris = useCallback(async () => {
    while (kerja.current) await kerja.current
    const teks = menunggu(kini.current)
    if (!teks.length) return
    setTerjemah('jalan')
    kerja.current = terjemahkan(teks).then((h) => {
      if (h) { kini.current = pasang(kini.current, h); setData(kini.current) }
      setTerjemah(h ? 'diam' : 'tidakAda')
    }, () => setTerjemah('gagal'))
    await kerja.current
    kerja.current = null
  }, [])

  useEffect(() => {
    if (!menunggu(data).length) return
    const t = setTimeout(isiInggris, 1000)
    return () => clearTimeout(t)
  }, [data, isiInggris])

  useEffect(() => {
    const jaga = (e: BeforeUnloadEvent) => { if (kini.current !== tersimpan.current) e.preventDefault() }
    addEventListener('beforeunload', jaga)
    return () => removeEventListener('beforeunload', jaga)
  }, [])

  // `kini` ikut diganti saat itu juga, supaya hasil terjemahan tidak menimpa ketikan terbaru.
  const ubah: Ubah = (f) => { setKabar(''); const b = structuredClone(kini.current); f(b); kini.current = b; setData(b) }
  const pindah = (m: Menu, s: string | null = null) => { setMenu(m); setSlug(s); scrollTo(0, 0) }

  const terbitkanDraf = async () => {
    setSibuk(true)
    setKabar('')
    try {
      // Kamus yang lama diunduh tidak boleh menahan penerbitan.
      await Promise.race([isiInggris(), new Promise((r) => setTimeout(r, 15_000))])
      if (await kirim()) {
        const h = await terbitkan()
        if ('masalah' in h) setMasalah(h.masalah)
        else { setMasalah([]); setTerbit(h.waktu); setKabar('Sudah terbit. Pengunjung melihat versi ini sekarang.') }
      }
    } catch { setKabar('Belum terbit karena sambungan terputus. Coba lagi.') }
    setSibuk(false)
    scrollTo({ top: 0, behavior: 'smooth' })
  }
  const lihat = async () => { const tab = open('about:blank'); if (await kirim()) { if (tab) tab.location = '/admin/draf' } else tab?.close() }

  const belumTerbit = simpan.waktu > terbit
  return (
    <BahasaEdit value={lang}>
      <header className="atas">
        <strong>Admin</strong>
        <p role="status" data-gagal={simpan.status === 'gagal' || undefined}>
          {simpan.status === 'menyimpan' ? 'Menyimpan' : simpan.status === 'gagal' ? simpan.pesan : simpan.waktu ? `Tersimpan ${jam(simpan.waktu)}${belumTerbit ? ', belum terbit' : ''}` : 'Belum ada perubahan'}
          {simpan.status === 'gagal' && <button type="button" onClick={kirim}>Coba lagi</button>}
        </p>
        <button type="button" onClick={lihat}>Lihat draf</button>
        <button type="button" className="utama" onClick={terbitkanDraf} disabled={sibuk}>{sibuk ? 'Menerbitkan' : 'Terbitkan'}</button>
      </header>
      <div className="badan">
        <nav aria-label="Menu admin">
          {(Object.keys(MENU) as Menu[]).map((m) => <button key={m} type="button" aria-current={m === menu ? 'page' : undefined} onClick={() => pindah(m)}>{MENU[m]}</button>)}
          <form action={keluar}><button>Keluar</button></form>
        </nav>
        <main>
          <div role="status">{kabar && <p className="kabar">{kabar} <a href="/id" target="_blank">Buka situs</a></p>}</div>
          {masalah.length > 0 && (
            <div className="ringkasan" role="alert">
              <h3>Belum bisa terbit. Ada {masalah.length} yang perlu dibereskan</h3>
              <ul>{masalah.map((x) => <li key={x.pesan}><button type="button" onClick={() => pindah(x.menu, x.slug ?? null)}>{x.pesan}</button></li>)}</ul>
            </div>
          )}
          {menu !== 'riwayat' && menu !== 'keamanan' && (
            <div className="bahasa" role="group" aria-label="Bahasa yang diubah">
              {(['id', 'en'] as const).map((b) => <button key={b} type="button" aria-pressed={b === lang} onClick={() => setLang(b)}>{b === 'id' ? 'Teks Indonesia' : 'Teks Inggris'}</button>)}
            </div>
          )}
          <div role="status">
            {menu !== 'riwayat' && menu !== 'keamanan' && terjemah === 'jalan' && <p className="bantuan">Mengisi teks Inggris. Pertama kali butuh waktu untuk mengunduh kamus.</p>}
            {(terjemah === 'gagal' || terjemah === 'tidakAda') && <p className="peringatan">{terjemah === 'gagal' ? 'Terjemahan belum berhasil.' : 'Browser ini belum bisa menerjemahkan.'} Untuk sementara teks Inggris diisi sama dengan Indonesia. {terjemah === 'gagal' ? <button type="button" className="ikut" onClick={isiInggris}>Coba lagi</button> : 'Buka admin dari Chrome atau Edge di laptop, nanti terisi sendiri.'}</p>}
          </div>
          {menu === 'proyek' && <DaftarProyek data={data} ubah={ubah} buka={slug} setBuka={(s) => pindah('proyek', s)} />}
          {menu === 'profil' && <Profil data={data} ubah={ubah} />}
          {menu === 'jejak' && <Jejak data={data} ubah={ubah} />}
          {menu === 'tentang' && <Tentang data={data} ubah={ubah} />}
          {menu === 'kontak' && <Kontak data={data} ubah={ubah} />}
          {menu === 'riwayat' && <Riwayat pakai={(d, w) => { setData(d); setKabar(`Versi ${tanggal(w)} sudah masuk ke draf. Tekan Terbitkan kalau sudah cocok.`) }} />}
          {menu === 'keamanan' && (
            <>
              <h2>Keamanan</h2>
              <p className="bantuan">Mengganti password akan mengeluarkan semua perangkat lain.</p>
              <FormSandi aksi={gantiSandi} tombol="Ganti password" kolom={[['lama', 'Password lama', 'current-password'], ['baru', 'Password baru, minimal 12 huruf atau angka', 'new-password'], ['ulang', 'Ulangi password baru', 'new-password']]} />
            </>
          )}
        </main>
      </div>
    </BahasaEdit>
  )
}

type Bagian = { data: Data; ubah: Ubah }

const Profil = ({ data: { profil: p }, ubah }: Bagian) => (
  <>
    <h2>Profil</h2>
    <Teks label="Nama" nilai={p.nama} ganti={(s) => ubah((d) => { d.profil.nama = s })} />
    <KolomGambar tembus judul="Foto" nilai={p.foto} ganti={(g) => ubah((d) => { d.profil.foto = g })} bantuan="Pakai PNG tanpa latar supaya foto tidak tampil sebagai kotak. Dari kepala sampai pinggang, tinggi 1600 atau lebih." />
    <TeksT panjang label="Kalimat pembuka" nilai={p.pembuka} ganti={(t) => ubah((d) => { d.profil.pembuka = t })} bantuan="Tulisan paling besar di beranda. Lebih kuat kalau di bawah 10 kata." />
    <TeksT label="Perkenalan" nilai={p.perkenalan} ganti={(t) => ubah((d) => { d.profil.perkenalan = t })} bantuan="Nama dan statusmu, misalnya mahasiswa atau lulusan." />
    <TeksT label="Judul di Google dan tab browser" nilai={p.judulHalaman} ganti={(t) => ubah((d) => { d.profil.judulHalaman = t })} />
    <TeksT panjang label="Ringkasan di Google" nilai={p.ringkasan} ganti={(t) => ubah((d) => { d.profil.ringkasan = t })} />
  </>
)

const Jejak = ({ data: { jejak }, ubah }: Bagian) => (
  <>
    <h2>Perjalanan</h2>
    <TeksT label="Judul bagian" nilai={jejak.judul} ganti={(t) => ubah((d) => { d.jejak.judul = t })} />
    <Daftar judul="Cerita" isi={jejak.daftar} ganti={(x) => ubah((d) => { d.jejak.daftar = x })} tambah="Tambah cerita" baru={() => ({ waktu: kosong(), judul: kosong(), isi: kosong(), gambar: { src: '', alt: kosong(), w: 0, h: 0 } })}>
      {(x, y) => (
        <>
          <TeksT label="Waktu" nilai={x.waktu} ganti={(waktu) => y({ ...x, waktu })} />
          <TeksT label="Judul" nilai={x.judul} ganti={(judul) => y({ ...x, judul })} />
          <TeksT panjang label="Isi" nilai={x.isi} ganti={(isi) => y({ ...x, isi })} />
          <KolomGambar judul="Gambar" nilai={x.gambar} ganti={(gambar) => y({ ...x, gambar })} />
        </>
      )}
    </Daftar>
  </>
)

const Tentang = ({ data: { tentang: t }, ubah }: Bagian) => (
  <>
    <h2>Tentang</h2>
    <TeksT label="Judul" nilai={t.judul} ganti={(x) => ubah((d) => { d.tentang.judul = x })} />
    <Daftar judul="Paragraf" isi={t.isi} ganti={(x) => ubah((d) => { d.tentang.isi = x })} baru={kosong} tambah="Tambah paragraf">{(x, y) => <TeksT panjang label="Paragraf" nilai={x} ganti={y} />}</Daftar>
    <Daftar judul="Fakta" isi={t.fakta} ganti={(x) => ubah((d) => { d.tentang.fakta = x })} baru={() => ({ judul: kosong(), isi: kosong() })} tambah="Tambah fakta">
      {(x, y) => <div className="dua"><TeksT label="Judul" nilai={x.judul} ganti={(judul) => y({ ...x, judul })} /><TeksT label="Isi" nilai={x.isi} ganti={(isi) => y({ ...x, isi })} /></div>}
    </Daftar>
  </>
)

function Kontak({ data: { kontak: k }, ubah }: Bagian) {
  const tautan = (n: 'linkedin' | 'instagram' | 'github', label: string) =>
    <Teks label={label} jenis="url" nilai={k[n]} ganti={(s) => ubah((d) => { d.kontak[n] = s.trim() })} galat={tautanAman(k[n]) ? undefined : 'Tautan harus diawali https://'} />
  return (
    <>
      <h2>Kontak</h2>
      <p className="bantuan">Kosongkan kolom untuk menyembunyikan ikonnya. Email wajib ada.</p>
      <Teks label="Email" jenis="email" nilai={k.email} ganti={(s) => ubah((d) => { d.kontak.email = s.trim() })} />
      <Teks label="WhatsApp" jenis="tel" nilai={k.wa} ganti={(s) => ubah((d) => { d.kontak.wa = s.replace(/\D/g, '').replace(/^0/, '62') })} bantuan="Nomor ini terlihat semua orang. Angka 0 di depan otomatis menjadi 62." />
      {tautan('linkedin', 'LinkedIn')}{tautan('instagram', 'Instagram')}{tautan('github', 'GitHub')}
      <TeksT label="Ajakan besar di kaki halaman" nilai={k.ajakan} ganti={(t) => ubah((d) => { d.kontak.ajakan = t })} />
      <TeksT panjang label="Penjelasan ajakan" nilai={k.ajakanIsi} ganti={(t) => ubah((d) => { d.kontak.ajakanIsi = t })} />
    </>
  )
}

function Riwayat({ pakai }: { pakai: (d: Data, waktu: number) => void }) {
  const [versi, setVersi] = useState<{ id: number; waktu: number }[] | null>(null)
  const [galat, setGalat] = useState('')
  const [pilih, setPilih] = useState<{ id: number; waktu: number } | null>(null)
  useEffect(() => { riwayat().then(setVersi, () => setGalat('Riwayat belum bisa dibaca. Muat ulang halaman ini.')) }, [])
  const kembalikan = async () => {
    const v = pilih!
    setPilih(null)
    try {
      const d = await ambilVersi(v.id)
      if (d) pakai(d, v.waktu)
    } catch { setGalat('Versi itu belum bisa diambil. Coba lagi.') }
  }
  return (
    <>
      <h2>Riwayat</h2>
      <p className="bantuan">Setiap kali kamu menerbitkan, satu versi disimpan. Yang tampil di sini 30 versi terakhir.</p>
      <p role="status" className="galat">{galat}</p>
      {!versi && !galat && <p>Memuat riwayat</p>}
      {versi?.length === 0 && <p>Belum ada versi. Versi pertama muncul setelah kamu menekan Terbitkan.</p>}
      <ul className="proyek">{versi?.map((v, i) => <li key={v.id}><span className="proyek-nama"><strong>{tanggal(v.waktu)}</strong>{i === 0 && <span>Sedang tampil di situs</span>}</span><button type="button" onClick={() => setPilih(v)}>Pakai versi ini</button></li>)}</ul>
      <Tanya buka={!!pilih} judul="Ganti draf dengan versi ini?" isi="Perubahan di draf yang belum terbit akan hilang. Situsnya sendiri belum berubah sampai kamu menekan Terbitkan." ya="Ganti draf" batal={() => setPilih(null)} lakukan={kembalikan} />
    </>
  )
}
