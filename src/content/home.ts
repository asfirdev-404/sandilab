/*
 * Teks Beranda. Bagian yang berisi data aplikasi (daftar algoritma, label
 * keamanan, contoh hasil) TIDAK ditulis di sini: HomePage mengambilnya dari
 * content/algorithms.ts dan menjalankan operasi aslinya, jadi tidak bisa
 * berbeda dari perilaku aplikasi. tests/consistency.test.ts menjaga
 * keterhubungannya.
 */

/** Teks Base64 untuk pratinjau Decoder di hero. Hasilnya dihitung auto-detect sungguhan. */
export const PREVIEW_SAMPLE = 'SGFsbyBkdW5pYSE=';

/** Algoritma yang ditampilkan sebagai kartu mengambang di hero (ID entri di algorithms.ts). */
export const HERO_FLOAT_IDS = ['base64', 'sha-256', 'caesar', 'aes-gcm'] as const;

export const BENEFIT_IDS = ['auto', 'chain', 'explain', 'safety', 'private'] as const;
export type BenefitId = (typeof BENEFIT_IDS)[number];

/** Judul dan teks kartu manfaat. Visualnya ada di HomePage (Record<BenefitId, ...> menjaga keduanya sejalan). */
export const BENEFITS: Record<BenefitId, { title: string; text: string }> = {
  auto: {
    title: 'Tebakan otomatis',
    text: 'Tidak tahu ini sandi apa? SandiLab mencoba Base64, Hex, URL, Biner, dan Caesar, lalu mengurutkan hasilnya dari yang paling mudah dibaca.',
  },
  chain: {
    title: 'Resep berantai',
    text: 'Sambung beberapa operasi dalam satu resep, misalnya Base64 lalu AES-GCM.',
  },
  explain: {
    title: 'Penjelasan berbahasa Indonesia',
    text: 'Setiap hasil disertai alasannya: langkah apa yang dicoba dan kenapa skornya tinggi atau rendah.',
  },
  safety: {
    title: 'Label keamanan',
    text: 'Tiap algoritma diberi label: aman dipakai, hanya edukasi, atau sudah tidak aman.',
  },
  private: {
    title: 'Berjalan di browser',
    text: 'Tidak ada server pemrosesan dan tidak ada akun. Teks yang kamu tempel tidak meninggalkan tab ini.',
  },
};

export const STEPS: readonly { title: string; text: string }[] = [
  { title: 'Tempel teks', text: 'Salin teks yang ingin kamu cek ke kotak Input di Decoder.' },
  {
    title: 'Pilih tebakan atau susun resep',
    text: 'Klik salah satu tebakan otomatis, atau tambahkan operasi sendiri dari daftar.',
  },
  {
    title: 'Baca alasannya',
    text: 'Lihat kenapa hasilnya begitu, lalu buka halaman Belajar untuk memahami algoritmanya.',
  },
];

/**
 * Penjelasan tiap label keamanan, urut seperti yang tampil. Kuncinya harus sama
 * dengan teks `badge.text` di content/algorithms.ts (dijaga consistency.test.ts).
 */
export const SAFETY_GROUPS: readonly { badge: string; summary: string; recommended?: boolean }[] = [
  {
    badge: 'Aman dipakai',
    summary:
      'Aman untuk tujuan yang tepat: SHA-256 dan SHA-512 untuk memeriksa keutuhan data, AES-GCM untuk merahasiakannya.',
    recommended: true,
  },
  {
    badge: 'Bukan enkripsi',
    summary: 'Hanya mengubah bentuk data. Siapa pun bisa membalikkannya tanpa kunci.',
  },
  {
    badge: 'Hanya edukasi',
    summary: 'Bagus untuk belajar cara kerja sandi, tapi mudah dipecahkan.',
  },
  {
    badge: 'Sudah tidak aman',
    summary: 'Sudah ditemukan collision. Jangan dipakai untuk keamanan.',
  },
];

export const FAQ: readonly { question: string; answer: string }[] = [
  {
    question: 'Apakah teks yang saya tempel dikirim ke server?',
    answer:
      'Tidak. Semua perhitungan berjalan di browser kamu. SandiLab tidak punya server pemrosesan, tidak punya database, dan tidak meminta akun.',
  },
  {
    question: 'Apa bedanya encoding, hash, dan enkripsi?',
    answer:
      'Encoding mengubah bentuk data tanpa kunci, jadi siapa pun bisa membalikkannya (Base64, Hex). Hash menghasilkan sidik jari data yang tidak bisa dikembalikan ke aslinya (SHA-256). Enkripsi mengunci data dengan password, dan hanya yang punya password yang bisa membukanya (AES-GCM).',
  },
  {
    question: 'Bagaimana tebakan otomatis bekerja?',
    answer:
      'SandiLab mencoba beberapa decoder pada teksmu, lalu menilai seberapa terbaca hasilnya: ada tidaknya kata umum, perbandingan huruf vokal, dan hal serupa. Hasil yang paling terbaca diurutkan paling atas. Tebakan bisa keliru, terutama untuk teks yang sangat pendek.',
  },
  {
    question: 'Kenapa MD5 dan SHA-1 diberi label tidak aman?',
    answer:
      'Untuk keduanya sudah ditemukan collision: dua data berbeda yang menghasilkan hash sama. Karena itu keduanya tidak cocok untuk tanda tangan digital atau menyimpan password. Untuk memeriksa file yang rusak saat diunduh, keduanya masih sering dipakai.',
  },
  {
    question: 'Bisakah SandiLab membuka hasil AES tanpa password?',
    answer:
      'Tidak. Password dipakai untuk membuat kunci lewat PBKDF2, dan AES-GCM juga memeriksa keaslian data, jadi password yang salah ditolak.',
  },
  {
    question: 'Amankah memakai SandiLab untuk data rahasia sungguhan?',
    answer:
      'SandiLab dibuat untuk belajar. Datamu tetap di browser, tapi untuk melindungi data penting, pakai alat yang sudah diaudit dan dipelihara luas.',
  },
];
