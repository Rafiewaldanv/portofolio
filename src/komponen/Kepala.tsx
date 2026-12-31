import type { Bahasa } from '@/lib/isi'
import { label } from '@/lib/label'
import { MenuHp } from './MenuHp'
import { MenuNav } from './MenuNav'

export const tautanMenu = (lang: Bahasa): [string, string][] => {
  const t = label[lang]
  return [[t.karya, `/${lang}#karya`], [t.perjalanan, `/${lang}#perjalanan`], [t.tentangNav, `/${lang}#tentang`], [t.kontak, '#kontak']]
}

/** `jalur` diisi di halaman karya, supaya bahasa berganti tanpa pindah halaman dan menu Karya tetap ditandai. */
export function Kepala({ lang, nama, draf, jalur = '' }: { lang: Bahasa; nama: string; draf: boolean; jalur?: string }) {
  const t = label[lang]
  const lain = lang === 'id' ? 'en' : 'id'
  const tautan = tautanMenu(lang)
  return (
    <>
      <a className="lewati" href="#isi">{t.lewati}</a>
      {draf && <p className="bilah-draf">{t.lewatDraf} <a href="/admin/draf?mati">{t.keluarDraf}</a></p>}
      <header className="kepala">
        <a className="nama" href={`/${lang}`}>{nama}</a>
        <nav aria-label={t.menu}>
          <MenuNav tautan={tautan} tetap={jalur ? 0 : undefined} />
          <a href={`/${lain}${jalur}`} hrefLang={lain} aria-label={t.gantiBahasa}>{lain.toUpperCase()}</a>
          <MenuHp label={t.bukaMenu} tutup={t.tutup} tautan={tautan} />
        </nav>
      </header>
    </>
  )
}
