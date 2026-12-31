import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'
import { ambilIsi } from '@/lib/data'
import { bahasa, punyaCerita, susunan, type Bahasa, type Karya } from '@/lib/isi'
import { label } from '@/lib/label'
import { Gambar } from '@/komponen/Gambar'
import { Ikon } from '@/komponen/Ikon'
import { Kaki } from '@/komponen/Kaki'
import { KaryaLain } from '@/komponen/KaryaLain'
import { Kepala } from '@/komponen/Kepala'
import { Magnet } from '@/komponen/Magnet'
import { Perjalanan } from '@/komponen/Perjalanan'
import { Rekaman } from '@/komponen/Rekaman'
import { Surel } from '@/komponen/Surel'

const nama = (slug: string) => ({ viewTransitionName: `k-${slug}` }) as CSSProperties

const Muka = ({ p, sizes }: { p: Karya; sizes: string }) =>
  p.video ? <Rekaman src={p.video} poster={p.sampul.src} /> : <Gambar src={p.sampul.src} alt="" width={1440} height={900} sizes={sizes} />

export default async function Beranda({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Bahasa
  if (!bahasa.includes(lang)) notFound()
  const { d, draf } = await ambilIsi(lang)
  const t = label[lang]
  const { sorotan, utama, lainnya } = susunan(d.proyek)
  const semua = `/${lang}/karya`
  const alamat = (p: Karya) => (punyaCerita(p) ? `${semua}/${p.slug}` : semua)
  // Dua kolom yang bergerak berlawanan di belakang foto.
  const depan = [...(sorotan ? [sorotan] : []), ...utama, ...lainnya].slice(0, 6)
  const kolom = [depan.filter((_, i) => i % 2 === 0), depan.filter((_, i) => i % 2 === 1)]

  return (
    <>
      <Kepala lang={lang} nama={d.profil.nama} draf={draf} />
      <main id="isi">
        <section className="pembuka">
          <div className="pembuka-teks">
            <h1>{d.profil.pembuka}</h1>
            <p>{d.profil.perkenalan}</p>
            <div className="aksi">
              <Magnet><a className="tombol" href="#karya">{t.lihatKarya}<Ikon nama="panah" /></a></Magnet>
              <Surel email={d.kontak.email} className="tautan kirim">{t.hubungi}<Ikon nama="kirim" /></Surel>
            </div>
          </div>
          <div className="dinding" role="group" aria-label={t.dinding}>
            {kolom.map((k, i) => (
              <div className="kolom" key={i}>
                {[0, 1].map((salinan) => k.map((p) => (
                  <a key={p.slug + salinan} href={alamat(p)} aria-label={p.nama} aria-hidden={salinan > 0 || undefined} tabIndex={salinan ? -1 : undefined}>
                    <Gambar src={p.sampul.src} alt="" width={1440} height={900} sizes="(max-width: 900px) 60vw, 28vw" priority={!salinan} />
                  </a>
                )))}
              </div>
            ))}
          </div>
          <div className="orang">
            <Image src={d.profil.foto.src} alt={d.profil.foto.alt} width={d.profil.foto.w} height={d.profil.foto.h} sizes="(max-width: 900px) 70vw, 40vw" quality={90} priority />
          </div>
        </section>

        <div id="karya">
          {sorotan && (
            <section className="herakles">
              <div className="herakles-kepala">
                <h2><a href={alamat(sorotan)}>{sorotan.nama}</a></h2>
                <p>{sorotan.kalimat}</p>
              </div>
              <a className="kipas" href={alamat(sorotan)} aria-label={`${sorotan.nama}. ${t.bukaCerita}`}>
                {sorotan.galeri.filter((g) => g.w > g.h).slice(0, 6).map((g) => <Gambar key={g.src} className="lembar" src={g.src} alt="" width={1120} height={700} sizes="(max-width: 900px) 50vw, 28vw" />)}
                <span className="utama" style={nama(sorotan.slug)}><Muka p={sorotan} sizes="(max-width: 900px) 84vw, 50vw" /></span>
              </a>
              <p className="catatan tengah">{sorotan.catatan}</p>
              <div className="herakles-kaki">
                <dl>{sorotan.fakta.map((f) => <div key={f.ket}><dt>{f.ket}</dt><dd>{f.angka}</dd></div>)}</dl>
                <Magnet><a className="tombol gelap" href={alamat(sorotan)}>{t.bukaCerita}<Ikon nama="panah" /></a></Magnet>
              </div>
            </section>
          )}

          {utama.length > 0 && (
            <section className="pilihan">
              <h2>{t.pilihan}</h2>
              <div className="kisi">
                {utama.map((p) => (
                  <a className="kartu" key={p.slug} href={alamat(p)}>
                    <span className="bingkai" style={nama(p.slug)}><Muka p={p} sizes="(max-width: 900px) 92vw, 92vw" /></span>
                    <span className="catatan">{p.catatan}</span>
                    <h3>{p.nama}<Ikon nama="panah" /></h3>
                    <p>{p.kalimat}</p>
                    <span className="tek">{p.tek}</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          <section className="lain">
            <div className="lain-kepala">
              <h2>{t.lainnya}</h2>
              <a className="tautan" href={semua}>{t.lihatSemua} ({d.proyek.length})<Ikon nama="panah" /></a>
            </div>
            <KaryaLain proyek={lainnya} t={t} lang={lang} />
          </section>
        </div>

        <Perjalanan t={d.jejak} />

        <section className="tentang" id="tentang">
          <h2>{d.tentang.judul}</h2>
          <div>
            {d.tentang.isi.map((p) => <p key={p}>{p}</p>)}
            <dl>{d.tentang.fakta.map((f) => <div key={f.isi}><dt>{f.judul}</dt><dd>{f.isi}</dd></div>)}</dl>
          </div>
        </section>
      </main>
      <Kaki lang={lang} d={d} />
    </>
  )
}
