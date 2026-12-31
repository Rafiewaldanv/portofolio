import type { Bahasa, Isi } from '@/lib/isi'
import { label } from '@/lib/label'
import { Gambar } from './Gambar'
import { Ikon, type NamaIkon } from './Ikon'
import { tautanMenu } from './Kepala'
import { Magnet } from './Magnet'
import { SalinEmail } from './SalinEmail'
import { Surel } from './Surel'

const Lorong = () => <Gambar src="/foto/lorong-server.webp" alt="" fill sizes="100vw" />

export function Kaki({ lang, d }: { lang: Bahasa; d: Isi }) {
  const t = label[lang]
  const kontak = d.kontak
  const media: [NamaIkon, string, string][] = [
    ['whatsapp', 'WhatsApp', kontak.wa && `https://wa.me/${kontak.wa}`],
    ['linkedin', 'LinkedIn', kontak.linkedin],
    ['instagram', 'Instagram', kontak.instagram],
    ['github', 'GitHub', kontak.github],
  ]
  return (
    <footer className="kaki" id="kontak">
      {/* Cahaya berjalan: gambar yang sama, lebih terang, terlihat lewat celah yang bergeser. */}
      <div className="kaki-latar" aria-hidden><Lorong /><div className="sorot"><div><Lorong /></div></div></div>
      <div className="kaki-ajakan">
        <h2>{kontak.ajakan}</h2>
        <div>
          <p>{kontak.ajakanIsi}</p>
          <div className="aksi">
            <Magnet><Surel email={kontak.email} className="tombol kirim">{t.kirimEmail}<Ikon nama="kirim" /></Surel></Magnet>
            <SalinEmail email={kontak.email} salin={t.salinEmail} tersalin={t.tersalin} />
          </div>
        </div>
      </div>
      <ul className="media">
        <li><Surel email={kontak.email}><Ikon nama="email" />Email</Surel></li>
        {media.filter((m) => m[2]).map(([ikon, nama, alamat]) => <li key={nama}><a href={alamat} target="_blank" rel="noopener"><Ikon nama={ikon} />{nama}</a></li>)}
      </ul>
      <div className="kaki-bawah">
        <p>© {new Date().getFullYear()} {d.profil.nama}</p>
        <nav aria-label={t.menu}>
          {tautanMenu(lang).slice(0, 3).map(([nama, alamat]) => <a key={nama} href={alamat}>{nama}</a>)}
          <a href="#isi">{t.keAtas}</a>
        </nav>
      </div>
    </footer>
  )
}
