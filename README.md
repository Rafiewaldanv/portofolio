# Portofolio Rafie Waldan Valerie

Web portofolio pribadi dalam bahasa Indonesia dan Inggris. Isinya karya, cerita di balik setiap proyek, dan perjalanan saya membangun sistem. Semua isi bisa diubah lewat halaman admin tanpa menyentuh kode.

## Fitur

- Dua bahasa, di `/id` dan `/en`
- Halaman cerita untuk karya utama, dan daftar semua karya dengan saringan jenis
- Admin untuk mengubah proyek, profil, perjalanan, dan kontak
- Draf, pratinjau, terbitkan, dan riwayat versi
- Unggah gambar dan video, paling besar 4 MB per berkas

## Teknologi

Next.js 16, React 19, TypeScript, CSS biasa, libSQL (Turso saat daring, satu berkas lokal di laptop), dan sharp.

## Menjalankan di laptop

Dibuat dan diuji dengan Node.js 22.

```bash
npm install
cp .env.example .env.local
npm run pintu    # membuat kunci dan menampilkan tautan admin
npm run sandi    # membuat password admin
npm run dev
```

Buka http://localhost:3210. Tautan dari `npm run pintu` cukup dibuka sekali di perangkatmu. Jangan dibagikan.

`npm run sandi` membuat database lokal di folder `data`. Kalau foldernya belum ada, jalankan `npm run dev` dan buka situsnya sekali lebih dulu.

## Perintah

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan mode pengembangan |
| `npm run build` | Membangun versi produksi |
| `npm run start` | Menjalankan hasil build |
| `npm run periksa` | Memeriksa tipe TypeScript |
| `npm run pintu` | Menampilkan tautan admin. Tambahkan `-- --baru` untuk mengganti kunci |
| `npm run sandi` | Membuat atau mengganti password admin |

## Admin di situs online

1. Buat database Turso dan hubungkan ke proyek Vercel.
2. Salin `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` ke berkas `.env.daring`. Berkas ini tidak ikut ke repo.
3. Jalankan `npm run pintu:daring`, lalu isi `ADMIN_KUNCI` di Vercel dengan kunci yang muncul.
4. Jalankan `npm run sandi:daring` untuk membuat password.
5. Deploy ulang.

## Pengaturan

Diisi di `.env.local`, atau di pengaturan hosting saat daring.

| Nama | Isi |
| --- | --- |
| `NEXT_PUBLIC_WA` | Nomor WhatsApp dengan kode negara. Kosong berarti ikonnya disembunyikan. Nomor ini terlihat oleh pengunjung |
| `ADMIN_KUNCI` | Kunci admin, minimal 32 huruf acak. Kosong berarti admin tertutup |
| `TURSO_DATABASE_URL` | Alamat database Turso, hanya untuk versi daring |
| `TURSO_AUTH_TOKEN` | Token database Turso, hanya untuk versi daring |

Berkas `.env.local` dan folder `data` tidak disimpan di repo ini.

## Susunan folder

| Folder | Isi |
| --- | --- |
| `src/app/[lang]` | Halaman umum |
| `src/app/admin` | Halaman admin |
| `src/komponen` | Komponen tampilan |
| `src/lib` | Data, keamanan, dan teks tetap |
| `src/lib/awal.json` | Isi bawaan sebelum ada versi yang diterbitkan |
| `alat` | Perintah untuk kunci dan password |
| `public` | Gambar dan video |

## Sumber foto

Semuanya berlisensi CC0.

- `foto/lorong-server.webp`: [rawpixel](https://www.rawpixel.com/image/5906639)
- `foto/kode.webp`: Markus Spiske, [rawpixel](https://www.rawpixel.com/image/432212)
- `foto/hanzi.webp`: Travel Coffee Book, [StockSnap](https://stocksnap.io/photo/operahouse-lights-4BDBA9091F)
