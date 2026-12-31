'use client'
import Image from 'next/image'
import { useState } from 'react'
import { BATAS, type Data, type Jenis, type Proyek, type Tempat } from '@/lib/isi'
import { jadikanSlug, tautanAman } from '@/lib/periksa'
import { Daftar, kosong, KolomGambar, Pilih, pindahkan, Tanya, Teks, TeksT, Unggah, Urut } from './kolom'

const TEMPAT: [Tempat, string][] = [['sorotan', 'Sorotan paling atas'], ['utama', 'Karya utama'], ['lainnya', 'Karya lainnya']]
const JENIS: [Jenis, string][] = [['web', 'Website dan aplikasi'], ['sistem', 'Sistem dan backend'], ['ai', 'AI dan belajar']]
const HTTPS = 'Tautan harus diawali https://'

type Sifat = { data: Data; ubah: (f: (d: Data) => void) => void; buka: string | null; setBuka: (s: string | null) => void }

export function DaftarProyek({ data, ubah, buka, setBuka }: Sifat) {
  const i = data.proyek.findIndex((p) => p.slug === buka)
  if (i >= 0) return <Edit key={buka} p={data.proyek[i]} ganti={(f) => ubah((d) => f(d.proyek[i], d))} hapus={() => { setBuka(null); ubah((d) => { d.proyek.splice(i, 1) }) }} kembali={() => setBuka(null)} />
  const utama = data.proyek.filter((p) => p.tampil && p.tempat === 'utama').length
  return (
    <>
      <h2>Proyek</h2>
      <p className="bantuan">Urutan di sini sama dengan urutan di situs. Beranda menampilkan satu sorotan, {BATAS.utama} karya utama, dan {BATAS.geser} karya lainnya. Selebihnya ada di halaman Semua karya.</p>
      {utama > BATAS.utama && <p className="peringatan">Ada {utama} karya utama. Beranda memuat {BATAS.utama} yang teratas, sisanya turun ke karya lainnya.</p>}
      <Tambah data={data} jadi={(p) => { ubah((d) => { d.proyek.unshift(p) }); setBuka(p.slug) }} />
      <ul className="proyek">
        {data.proyek.map((p, k) => (
          <li key={p.slug} data-sembunyi={!p.tampil || undefined}>
            <div className="mini">{p.sampul.src && <Image src={p.sampul.src} alt="" width={p.sampul.w} height={p.sampul.h} sizes="120px" quality={90} />}</div>
            <button type="button" className="proyek-nama" onClick={() => setBuka(p.slug)}><strong>{p.nama || 'Tanpa nama'}</strong><span>{p.tampil ? TEMPAT.find((t) => t[0] === p.tempat)![1] : 'Disembunyikan'}</span></button>
            <Urut i={k} jumlah={data.proyek.length} nama={p.nama} pindah={(ke) => ubah((d) => { d.proyek = pindahkan(d.proyek, k, ke) })} />
          </li>
        ))}
      </ul>
    </>
  )
}

function Tambah({ data, jadi }: { data: Data; jadi: (p: Proyek) => void }) {
  const [buka, setBuka] = useState(false)
  const [nama, setNama] = useState('')
  const [kode, setKode] = useState('')
  const [galat, setGalat] = useState('')
  const [sibuk, setSibuk] = useState(false)
  if (!buka) return <button type="button" className="utama" onClick={() => setBuka(true)}>Tambah proyek</button>

  const buat = async () => {
    const repo = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(kode.trim())
    if (kode.trim() && !repo) return setGalat('Tautannya harus seperti https://github.com/nama/proyek')
    if (!nama.trim() && !repo) return setGalat('Isi nama proyek, atau tempel tautan GitHub.')
    setSibuk(true)
    let g: { name?: string; description?: string; language?: string; homepage?: string } = {}
    if (repo) {
      try {
        const r = await fetch(`https://api.github.com/repos/${repo[1]}/${repo[2]}`)
        if (r.ok) g = await r.json()
      } catch { /* Tetap lanjut: kolomnya bisa diisi sendiri. */ }
    }
    const judul = nama.trim() || (g.name ?? repo![2]).replace(/[-_]+/g, ' ')
    const dasar = jadikanSlug(judul) || 'proyek'
    let slug = dasar
    for (let n = 2; data.proyek.some((p) => p.slug === slug); n++) slug = `${dasar}-${n}`
    jadi({
      slug, nama: judul, jenis: 'web', tempat: 'lainnya', tampil: false, kalimat: { id: g.description ?? '', en: '' }, ringkas: kosong(),
      waktu: { id: new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), en: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) },
      tek: g.language ?? '', kode: repo ? `https://github.com/${repo[1]}/${repo[2]}` : '', situs: g.homepage && tautanAman(g.homepage) ? g.homepage : '', video: '',
      sampul: { src: '', alt: kosong(), w: 0, h: 0 }, catatan: kosong(), masalah: kosong(), alur: [], bangun: [], galeri: [], batas: kosong(), fakta: [],
    })
  }
  return (
    <form className="tambah" onSubmit={(e) => { e.preventDefault(); buat() }}>
      <Teks label="Nama proyek" nilai={nama} ganti={setNama} bantuan="Boleh kosong kalau tautan GitHub diisi." />
      <Teks label="Tautan GitHub (opsional)" nilai={kode} ganti={setKode} bantuan="Deskripsi dan bahasa pemrograman terisi sendiri dari repo publik." />
      <p role="status" className="galat">{galat}</p>
      <div className="deret"><button className="utama" disabled={sibuk}>{sibuk ? 'Membaca GitHub' : 'Buat proyek'}</button><button type="button" onClick={() => setBuka(false)}>Batal</button></div>
    </form>
  )
}

function Edit({ p, ganti, hapus, kembali }: { p: Proyek; ganti: (f: (p: Proyek, d: Data) => void) => void; hapus: () => void; kembali: () => void }) {
  const [tanya, setTanya] = useState(false)
  const isi = <K extends keyof Proyek>(k: K) => (v: Proyek[K]) => ganti((x) => { x[k] = v })
  return (
    <>
      <button type="button" className="kembali" onClick={kembali}>Semua proyek</button>
      <h2>{p.nama || 'Proyek baru'}</h2>
      <label className="centang"><input type="checkbox" checked={p.tampil} onChange={(e) => isi('tampil')(e.target.checked)} />Tampilkan di situs</label>

      <section>
        <h3>Dasar</h3>
        <Teks label="Nama" nilai={p.nama} ganti={isi('nama')} />
        <TeksT label="Satu kalimat" nilai={p.kalimat} ganti={isi('kalimat')} bantuan="Tampil di kartu dan di bawah judul." />
        <div className="dua">
          <Pilih label="Penempatan" nilai={p.tempat} pilihan={TEMPAT} bantuan="Hanya ada satu sorotan. Yang lama turun jadi karya utama." ganti={(t) => ganti((x, d) => { if (t === 'sorotan') for (const y of d.proyek) if (y.tempat === 'sorotan') y.tempat = 'utama'; x.tempat = t })} />
          <Pilih label="Jenis" nilai={p.jenis} pilihan={JENIS} ganti={isi('jenis')} bantuan="Dipakai saringan di halaman Semua karya." />
          <Teks label="Teknologi" nilai={p.tek} ganti={isi('tek')} bantuan="Pisahkan dengan koma." />
          <TeksT label="Waktu" nilai={p.waktu} ganti={isi('waktu')} />
          <Teks label="Tautan kode (opsional)" jenis="url" nilai={p.kode} ganti={isi('kode')} galat={tautanAman(p.kode) ? undefined : HTTPS} />
          <Teks label="Tautan situs (opsional)" jenis="url" nilai={p.situs} ganti={isi('situs')} galat={tautanAman(p.situs) ? undefined : HTTPS} />
        </div>
      </section>

      <section>
        <h3>Gambar</h3>
        <KolomGambar judul="Sampul" nilai={p.sampul} ganti={isi('sampul')} bantuan="Paling pas 2880 x 1800." />
        <TeksT label="Keterangan gambar" nilai={p.catatan} ganti={isi('catatan')} bantuan="Tertulis di bawah gambar. Contoh: Tampilan asli dengan data contoh." />
        <div className="kolom">
          <h4>Video (opsional)</h4>
          <p className="bantuan">Menggantikan gambar sampul saat terlihat. MP4 atau WebM, paling besar 4 MB, tanpa suara.</p>
          {p.video && <video src={p.video} controls muted preload="metadata" />}
          <div className="deret"><Unggah video tombol={p.video ? 'Ganti video' : 'Pilih video'} selesai={(h) => isi('video')(h.src)} />{p.video && <button type="button" onClick={() => isi('video')('')}>Hapus video</button>}</div>
        </div>
        <Daftar judul="Galeri" isi={p.galeri} ganti={isi('galeri')} bantuan={p.tempat === 'sorotan' ? 'Enam gambar mendatar pertama ikut keluar dari balik layar di beranda.' : 'Bisa digeser di halaman cerita.'}>
          {(g, gantiG) => <KolomGambar judul="Gambar galeri" nilai={g} ganti={gantiG} />}
        </Daftar>
        <Unggah banyak tombol="Tambah gambar galeri" selesai={(h) => ganti((x) => { x.galeri.push({ src: h.src, w: h.w, h: h.h, alt: kosong() }) })} />
      </section>

      <section>
        <h3>Cerita</h3>
        <TeksT panjang label="Ringkasan" nilai={p.ringkas} ganti={isi('ringkas')} bantuan="Tampil di lembar bawah kalau proyek belum punya cerita lengkap." />
        <TeksT panjang label="Masalahnya" nilai={p.masalah} ganti={isi('masalah')} bantuan="Setelah diisi, proyek ini punya halaman cerita sendiri." />
        <Daftar judul="Cara kerja" isi={p.alur} ganti={isi('alur')} baru={kosong} tambah="Tambah langkah">{(x, y) => <TeksT label="Langkah" nilai={x} ganti={y} />}</Daftar>
        <Daftar judul="Yang dibangun" isi={p.bangun} ganti={isi('bangun')} baru={() => ({ judul: kosong(), isi: kosong() })} tambah="Tambah bagian">
          {(x, y) => <><TeksT label="Judul" nilai={x.judul} ganti={(judul) => y({ ...x, judul })} /><TeksT panjang label="Penjelasan" nilai={x.isi} ganti={(z) => y({ ...x, isi: z })} /></>}
        </Daftar>
        <TeksT panjang label="Yang belum selesai" nilai={p.batas} ganti={isi('batas')} />
        {p.tempat === 'sorotan' && (
          <Daftar judul="Angka di sorotan" isi={p.fakta} ganti={isi('fakta')} baru={() => ({ angka: '', ket: kosong() })} tambah="Tambah angka">
            {(x, y) => <div className="dua"><Teks label="Angka" nilai={x.angka} ganti={(angka) => y({ ...x, angka })} /><TeksT label="Arti angkanya" nilai={x.ket} ganti={(ket) => y({ ...x, ket })} /></div>}
          </Daftar>
        )}
      </section>

      <button type="button" className="bahaya" onClick={() => setTanya(true)}>Hapus proyek ini</button>
      <Tanya buka={tanya} judul={`Hapus ${p.nama || 'proyek ini'}?`} isi="Proyek hilang dari draf. Versi yang sudah terbit masih bisa diambil dari menu Riwayat." ya="Hapus proyek" batal={() => setTanya(false)} lakukan={hapus} />
    </>
  )
}
