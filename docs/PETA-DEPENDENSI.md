# Peta dependensi: kalau mengubah X, cek Y

Dokumen ini adalah "ingatan" project. Tujuannya satu: **kalau satu file berubah,
file yang bergantung padanya ikut diperbarui**, supaya tidak ada kode yang
bertabrakan. Baca dulu sebelum mengubah file inti, dan perbarui dokumen ini kalau
menambah hubungan baru antarfile.

Perintah penjaga (jalankan sebelum commit atau PR):

```
npm run check     # typecheck + semua tes + build
```

`tsc` menangkap ketidaksesuaian tipe, `tests/consistency.test.ts` menangkap
ketidaksesuaian data antarfile (misalnya operasi baru yang belum punya
penjelasan), dan `vite build` memastikan hasil akhirnya bisa dibuat.

## 1. Peta hubungan antarfile

| Kalau kamu mengubah ... | ... maka periksa / ikut ubah | Penjaga otomatis |
|---|---|---|
| `core/ids.ts` (daftar `OP_IDS`) | `core/registry.ts`, `content/algorithms.ts` (`relatedOps`), `core/detect/detectors.ts` (`step.opId`), `tests/` | Tipe `OpId`: TypeScript error di semua file yang belum mengikuti; `consistency.test.ts` |
| `core/types.ts` (`Operation`, `ParamSpec`, `RecipeStep`, `Result`) | Semua file di `core/operations/**`, `core/recipe.ts`, `ui/components/RecipePanel.tsx` (membaca `ParamSpec`), `workers/*` | TypeScript error |
| Parameter operasi (`params` di file operasi) | `core/detect/detectors.ts` (parameter yang dikirim detektor), `content/algorithms.ts` (`example.params`), `RecipePanel` (otomatis dari `ParamSpec`) | `consistency.test.ts` (parameter detektor harus dikenal operasi) |
| `core/operations/crypto/aesGcm.ts` (format keluaran, konstanta `AES_*`) | `core/detect/autoDetect.ts` (mengenali format AES), `core/operations/crypto/kdf.ts` (iterasi PBKDF2) | `detect.test.ts` (tes pengenalan format AES) |
| `core/operations/crypto/kdf.ts` (`PBKDF2_ITERATIONS`) | Data lama tidak bisa didekripsi: naikkan `AES_FORMAT_VERSION` di `aesGcm.ts` | Tes AES di `operations.test.ts` |
| `core/detect/readability.ts` (`PLAUSIBLE_SCORE`, `READABLE_SCORE`, rumus skor) | `core/detect/detectors.ts` (`minScore` Caesar), `core/detect/autoDetect.ts` (petunjuk dan pemangkasan), `ai/explain.ts` (kalimat penilaian), `ui/state/useDecoder.ts` (kandidat teratas hanya dipilih otomatis kalau skor ≥ `PLAUSIBLE_SCORE`) | `detect.test.ts` (ambang skor) |
| `core/detect/detectors.ts` (detektor atau `Attempt`) | `ai/explain.ts` (memakai `Attempt.explain` lewat `Candidate.reasons`), `content/algorithms.ts` (penjelasan di halaman Belajar) | `consistency.test.ts`, `detect.test.ts` |
| Bentuk `Candidate`, `Hint`, `Rejected`, `AutoDetectResult` di `core/detect/autoDetect.ts` | `workers/messages.ts`, `ui/state/useAutoDetect.ts`, `ui/state/useDecoder.ts`, `ui/components/Candidates.tsx`, `ai/explain.ts` | TypeScript error |
| `content/algorithms.ts` | `ui/pages/LearnPage.tsx`, `ui/components/Explanation.tsx` (tautan lewat `learnIdForOp`) | `consistency.test.ts` (semua operasi punya entri; contoh dijalankan lewat operasi asli) |
| `content/tone.ts` | `ui/components/Badge.tsx`, `OperationList.tsx`, `content/algorithms.ts` | TypeScript error |
| Nama kelas di `ui/styles.css` | Komponen yang memakai kelas itu (cari nama kelasnya dengan pencarian teks) | Tidak ada: periksa tampilan manual |
| `ui/router.ts` (format hash, `Route`) | `ui/App.tsx` (menu, judul tab, pilihan halaman), `ui/components/Footer.tsx`, `ui/components/Explanation.tsx`, `ui/pages/HomePage.tsx`, `ui/pages/LearnPage.tsx` (semuanya memakai `homeHref`, `decoderHref`, `learnHref`; jangan menulis `#/...` langsung) | `tests/router.test.ts`; TypeScript menandai `switch` di `App.tsx` yang belum menangani rute baru |
| `content/home.ts` (teks Beranda) | `ui/pages/HomePage.tsx`. Bagian data (daftar algoritma, hasil contoh, label keamanan) sengaja tidak ditulis di sini: diambil dari `content/algorithms.ts` dan dijalankan lewat operasi asli | `consistency.test.ts` bagian "konten Beranda" |
| `BENEFIT_IDS` di `content/home.ts` | `VISUALS` dan `BENEFIT_ICONS` di `ui/pages/HomePage.tsx` (bertipe `Record<BenefitId, ...>`), kelas `.bento__card--<id>` di `ui/styles.css` (hanya `auto` yang punya aturan khusus) | TypeScript error untuk `VISUALS` dan `BENEFIT_ICONS` |
| `badge.text` di `content/algorithms.ts` | `SAFETY_GROUPS` di `content/home.ts` (penjelasan tiap label, urutan tampil, satu kelompok `recommended`) | `consistency.test.ts` (label tanpa penjelasan, atau penjelasan tanpa label) |
| `HERO_FLOAT_IDS` di `content/home.ts` | Posisi `.float--tl/tr/bl/br` di `ui/styles.css` (tepat empat kartu) dan `FLOAT_POSITIONS` di `HomePage.tsx` | `consistency.test.ts` (jumlah dan keberadaan entri) |
| `PREVIEW_SAMPLE` di `content/home.ts` | Pratinjau Decoder dan kartu "Tebakan otomatis" di Beranda memakai hasil `autoDetect` sungguhan. Kalau aturan deteksi berubah dan kandidat teratas bukan Base64 lagi, pratinjau ikut berubah | `consistency.test.ts` (kandidat teratas harus Base64 dengan hasil "Halo dunia!") |
| Warna di `:root` pada `ui/styles.css` | Kontras teks minimal 4,5:1, garis kolom isian (`--field-edge`) minimal 3:1. Warna baru yang dipakai untuk teks perlu ditambahkan ke daftar di tes kontras | `tests/contrast.test.ts` (membaca variabel `:root` langsung dan menghitung rasio WCAG) |
| Font (`main.tsx` impor, `--font-*` di `styles.css`, `src/fonts.d.ts`) | Tambah font baru: impor di `main.tsx`, tambahkan ke variabel `--font-*`, dan kalau paketnya memetakan impor tanpa `.css`, tambahkan deklarasi di `src/fonts.d.ts`. Semua font harus self-hosted (CSP `font-src 'self'`) | `npm run build` |
| `vercel.json` (header CSP) | Semua pemuatan sumber luar (font, worker, gambar). Saat ini semuanya `'self'` | Uji manual setelah deploy (lihat README) |

## 2. Checklist menambah operasi baru

Lakukan berurutan; `npm run check` akan gagal sampai semuanya lengkap.

1. Tambahkan ID di `core/ids.ts`.
2. Tulis operasi di `core/operations/<kategori>/<nama>.ts` (patuhi kontrak `Operation`).
3. Daftarkan di `core/registry.ts`.
4. Tambahkan atau perluas entri di `content/algorithms.ts` (isi `relatedOps`).
5. Tambahkan tes dengan nilai baku yang sudah diketahui di `tests/operations.test.ts`.
6. Kalau jenisnya bisa dikenali otomatis: tambahkan detektor di `core/detect/detectors.ts` dan tes di `tests/detect.test.ts`.

## 3. Aturan yang tidak boleh dilanggar

- `core/` tidak boleh mengimpor apa pun dari `ui/`, `workers/`, atau `ai/`.
- Teks dari pengguna atau hasil decode **hanya** ditampilkan sebagai teks di React
  (`{teks}`), tidak pernah lewat `dangerouslySetInnerHTML` atau `innerHTML`.
- Tidak ada `style` inline atau skrip inline: CSP di `vercel.json` memblokirnya. Lebar bar
  memakai elemen `<progress>`, bukan `style={{ width }}`.
- Link di dalam halaman tidak boleh memakai anchor `#bagian`: hash dipakai router. Pindah
  halaman otomatis menggulir ke atas (`App.tsx`).
- Animasi hanya satu: judul hero (`ScrambleText`), sekali saat dibuka, dan mati total
  kalau pengguna memilih "kurangi gerakan".
- Jangan membuat algoritma kripto sendiri untuk keperluan keamanan. Pakai Web
  Crypto. (MD5 ditulis manual hanya karena Web Crypto sengaja tidak menyediakannya;
  labelnya "lemah".)
- Input pengguna tidak dikirim ke server mana pun.
