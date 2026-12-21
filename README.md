# SandiLab

Alat belajar enkripsi, encoding, dan hash berbahasa Indonesia. Semua diproses di
browser; tidak ada data yang dikirim ke server.

Tiga halaman:

- **Beranda**: pengenalan singkat (hero, pratinjau Decoder, manfaat, tiga langkah,
  perbandingan label keamanan, FAQ). Kartu dan pratinjaunya menjalankan operasi asli,
  bukan gambar.
- **Decoder**: tempel teks, pilih operasi atau lihat tebakan otomatis (auto-detect),
  sambung beberapa operasi jadi resep, lalu lihat hasil dan penjelasannya.
- **Belajar**: penjelasan tiap algoritma (cara kerja, contoh yang dijalankan
  langsung, kapan dipakai, kelemahan, label keamanan).

## Menjalankan

Butuh Node.js 20.19 atau lebih baru.

```
npm install
npm run dev        # buka alamat yang ditampilkan (biasanya http://localhost:5173)
```

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm test` | Jalankan semua tes (Vitest) |
| `npm run build` | Cek tipe, lalu bangun versi produksi ke `dist/` |
| `npm run check` | Typecheck + tes + build. **Jalankan sebelum commit atau PR.** |

## Deploy ke Vercel

1. Dorong project ke GitHub, lalu impor repositori di Vercel (preset Vite terdeteksi otomatis).
2. Header keamanan (CSP, HSTS, dan lainnya) sudah diatur di `vercel.json`.
3. Setelah deploy, uji dengan Lighthouse dan securityheaders.com, lalu pastikan
   Decoder dan Belajar berjalan tanpa error CSP di konsol browser. Hasilnya bisa
   dilampirkan di laporan.

## Struktur

```
src/
  core/                  # logika murni, tanpa UI
    ids.ts               # daftar ID operasi (sumber tunggal)
    types.ts             # kontrak: Operation, ParamSpec, RecipeStep, Result
    registry.ts          # semua operasi, bertipe Record<OpId, Operation>
    recipe.ts            # menjalankan urutan operasi
    operations/          # encoding/, hash/, crypto/, classical/
    detect/              # detectors, readability, autoDetect
    utils/               # bytes, format, params, result
  workers/               # auto-detect di Web Worker
  content/               # isi halaman Belajar (algorithms.ts) dan Beranda (home.ts)
  ai/explain.ts          # penjelasan dari template (tingkat 1, tanpa LLM)
  ui/                    # halaman, komponen, state, CSS
tests/                   # tes operasi, resep, detect, dan konsistensi antarfile
docs/PETA-DEPENDENSI.md  # kalau mengubah X, cek Y  <-- baca sebelum mengubah file inti
```

## Tampilan

Tema gelap dengan aksen mint-teal. Semua warna ada di `:root` pada `src/ui/styles.css`.
Font (self-hosted lewat `@fontsource`): Big Shoulders Display untuk judul, Space Grotesk
untuk teks, JetBrains Mono untuk data. Satu-satunya animasi otomatis adalah judul hero;
`prefers-reduced-motion` mematikannya. Alamat halaman: `#/` (Beranda), `#/decoder`,
`#/belajar/<id>`.

## Aturan kerja tim

1. Baca `docs/PETA-DEPENDENSI.md` sebelum mengubah file inti, dan perbarui kalau
   menambah hubungan baru antarfile.
2. `core/` tidak mengimpor dari `ui/`.
3. Satu fitur satu branch, digabung lewat pull request dan di-review anggota lain.
4. Setiap operasi baru wajib punya tes dengan nilai baku yang sudah diketahui.
5. `npm run check` harus hijau sebelum menggabungkan PR.

## Yang belum ada (rencana)

- Penjelasan AI berbasis LLM (tingkat 2): butuh fungsi serverless dan API key.
  Penjelasan dari template sudah berjalan.
- Enkripsi file (saat ini teks saja).
- Mode gelap, pembangkit dan penguji password, kuis mini.
