# WhatsApp Wrapped

Aplikasi web interaktif untuk merangkum statistik ekspor chat WhatsApp (`.zip` atau `.txt`) menjadi rangkaian slide cerita bergaya Spotify Wrapped. Seluruh pembacaan file dan perhitungan statistik berjalan 100% di browser pengguna tanpa mengirim data chat ke server mana pun dan tanpa menampilkan isi kalimat obrolan.

## Fitur Utama

- **Proses 100% Lokal di Browser**: Mendukung file mentah `.zip` hasil fitur *Ekspor Chat (Tanpa Media)* dari WhatsApp Android maupun iPhone (iOS), serta file `.txt` langsung.
- **Dukungan Chat 1-on-1 dan Grup**: Mendeteksi format tanggal `DD/MM/YYYY`, `MM/DD/YYYY`, maupun `YYYY/MM/DD`, format 12/24 jam, serta pesan multi-baris.
- **Filter Tahun Otomatis**: Jika arsip obrolan mencakup lebih dari satu tahun, pengguna bisa berpindah antara tahun tertentu atau gabungan semua tahun.
- **7 Bab Statistik + Sampul**:
  1. **Statistik Umum**: Total pesan, kata, hari aktif, media, stiker, tautan, dan perbandingan kontribusi pengirim.
  2. **Pola Waktu**: Jam paling ramai, grafik distribusi 24 jam per rentang waktu, grafik 7 hari, dan rekor chat paling malam.
  3. **Rekor Kalender**: Tanggal dengan pesan terbanyak dalam satu hari dan grafik aktivitas bulanan.
  4. **Dinamika Obrolan**: Peta interaktif pembuka chat harian, inisiatif setelah jeda 4+ jam, serta rata-rata dan median kecepatan membalas.
  5. **Streak & Jeda Terlama**: Rekor hari berturut-turut tanpa putus dan jeda komunikasi terpanjang lengkap dengan waktu tunggu masing-masing pihak.
  6. **Kebiasaan & Ekspresi**: Kata andalan (dengan penyaringan kata umum/stopwords), Top 5 emoji bergaya WhatsApp/Apple, rekor pesan terpanjang, dan frekuensi *double-text*.
  7. **Vonis Akhir**: Penilaian transparan dari 6 indikator statistik beserta kartu pembelaan untuk pihak lainnya.
- **Navigasi Mobile & Desktop**: Mode tap/geser (*swipe*), *auto-play*, dan mode gulir vertikal (*scroll-snap*) tanpa scrollbar terlihat, plus tata letak 3 kolom di layar desktop.
- **Ekspor Gambar PNG**:
  - Simpan masing-masing slide (`Simpan Slide`) ke format PNG resolusi tinggi (`pixelRatio: 3`) dengan kontrol UI otomatis disembunyikan.
  - Unduh poster ringkasan ukuran Story (`1080x1920`) yang digambar lewat HTML5 Canvas.

## Teknologi

- [Next.js 15](https://nextjs.org/) (App Router) & React 19
- TypeScript
- Tailwind CSS v4
- Framer Motion
- `html-to-image`

## Struktur Proyek

```text
src/
├── app/
│   ├── globals.css          # Variabel tema, utilitas scrollbar, dan aturan ekspor PNG
│   ├── layout.tsx           # Konfigurasi font (Fraunces & Plus Jakarta Sans) dan metadata
│   └── page.tsx             # Pengelola unggah file dan transisi antar tampilan
├── components/
│   ├── slides/              # Komponen SlideCover sampai SlideVerdict (7 bab)
│   ├── AnimatedNumber.tsx   # Animasi angka dengan dukungan prefers-reduced-motion
│   ├── Providers.tsx        # Konfigurasi global Framer Motion
│   ├── RecapDialog.tsx      # Modal ringkasan angka dan unduh poster Story
│   ├── StoryExperience.tsx  # Stage cerita responsif (tap, scroll-snap, dan kontrol desktop)
│   ├── UploadLanding.tsx    # Halaman unggah dan panduan ekspor WhatsApp Android/iOS
│   └── WhatsAppEmoji.tsx    # Renderer emoji PNG bergaya WhatsApp/Apple
└── lib/
    ├── export-slide-image.ts # Utilitas tangkap slide menjadi file PNG
    ├── summary-canvas.ts     # Generator poster ringkasan Canvas 1080x1920
    ├── whatsapp-emoji.ts     # Pemetaan URL dan cache gambar emoji
    └── whatsapp-parser.ts    # Ekstraktor ZIP dan mesin parser/statistik chat WhatsApp
```

## Menjalankan Secara Lokal

Pastikan Node.js dan npm sudah terpasang, lalu jalankan perintah berikut di root proyek:

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser untuk mencoba aplikasi.

Perintah lainnya:

```bash
npm run build   # Build produksi Next.js
npm run start   # Menjalankan hasil build produksi
npm run lint    # Memeriksa lint Next.js
```

## Privasi

- Tidak ada unggahan file ke backend atau API penyimpanan chat.
- Kalimat utuh pesan tidak disimpan maupun ditampilkan di slide atau hasil unduhan gambar.
- Folder `chat/` dan file ekspor `.zip` / `.txt` sudah dikecualikan di `.gitignore` dan `.vercelignore` agar arsip pribadi tidak ikut terkirim saat deploy atau push ke GitHub.
