import type { OpId } from '@/core/ids';
import type { Category, ParamValues } from '@/core/types';
import type { Tone } from '@/content/tone';

/*
 * Isi halaman Belajar. Contoh input/output TIDAK ditulis manual: halaman
 * menjalankan operasi aslinya (lihat LearnPage), jadi contoh tidak bisa
 * berbeda dari perilaku aplikasi. relatedOps menghubungkan tiap entri ke
 * operasi di registry; tests/consistency.test.ts memastikan semua operasi
 * punya penjelasan.
 */

export interface AlgorithmExample {
  opId: OpId;
  input: string;
  params?: ParamValues;
  /** Catatan di samping input, misalnya "geser 3". */
  inputNote?: string;
  /** Untuk keluaran acak (AES): tampilkan teks ini, jangan jalankan operasinya. */
  staticOutput?: string;
}

export interface Algorithm {
  id: string;
  name: string;
  category: Category;
  badge: { tone: Tone; text: string };
  what: string;
  how: readonly string[];
  example: AlgorithmExample;
  use: string;
  weak: string;
  relatedOps: readonly OpId[];
}

export const CATEGORY_LABELS: Record<Category, string> = {
  encoding: 'Encoding',
  hash: 'Hash',
  encryption: 'Enkripsi',
  classical: 'Cipher klasik',
};

export const CATEGORY_ORDER: readonly Category[] = ['encoding', 'hash', 'encryption', 'classical'];

export const algorithms: readonly Algorithm[] = [
  {
    id: 'base64',
    name: 'Base64',
    category: 'encoding',
    badge: { tone: 'warn', text: 'Bukan enkripsi' },
    what: 'Cara menulis data memakai 64 karakter yang aman dikirim lewat teks, seperti email, URL, dan JSON. Ini hanya perubahan bentuk, bukan penyembunyian.',
    how: [
      'Ambil data per 3 byte (24 bit).',
      'Pecah jadi 4 kelompok, masing-masing 6 bit.',
      'Petakan tiap kelompok ke satu dari 64 karakter. Tanda = menutup sisa.',
    ],
    example: { opId: 'base64-encode', input: 'Halo' },
    use: 'Lampiran email, gambar di dalam HTML atau CSS, dan bagian dari token JWT.',
    weak: 'Siapa pun bisa membalikkannya tanpa kunci. Jangan dipakai untuk menyembunyikan password.',
    relatedOps: ['base64-encode', 'base64-decode'],
  },
  {
    id: 'hex',
    name: 'Hex',
    category: 'encoding',
    badge: { tone: 'warn', text: 'Bukan enkripsi' },
    what: 'Cara menulis tiap byte sebagai dua karakter dari 0-9 dan a-f (heksadesimal).',
    how: [
      'Ambil data per byte (8 bit).',
      'Pecah jadi dua kelompok 4 bit.',
      'Tulis tiap kelompok sebagai satu digit hex (0-9, a-f).',
    ],
    example: { opId: 'hex-encode', input: 'Halo' },
    use: 'Menampilkan hash, kode warna, alamat memori, dan data biner agar bisa dibaca manusia.',
    weak: 'Sama seperti Base64, ini hanya cara menulis ulang, bukan penyembunyian. Ukuran data jadi dua kali lipat.',
    relatedOps: ['hex-encode', 'hex-decode'],
  },
  {
    id: 'url',
    name: 'URL encoding',
    category: 'encoding',
    badge: { tone: 'warn', text: 'Bukan enkripsi' },
    what: 'Mengganti karakter yang tidak aman di alamat web dengan tanda % diikuti dua digit hex.',
    how: [
      'Ubah karakter jadi byte UTF-8.',
      'Karakter yang tidak aman diganti %XX (XX = nilai hex byte).',
      'Huruf, angka, dan beberapa tanda aman dibiarkan.',
    ],
    example: { opId: 'url-encode', input: 'a b&c' },
    use: 'Mengirim spasi, simbol, atau huruf non-Latin lewat URL dan data formulir.',
    weak: 'Hanya perubahan bentuk, bukan penyembunyian. Salah mendekode dua kali bisa menimbulkan celah keamanan di aplikasi web.',
    relatedOps: ['url-encode', 'url-decode'],
  },
  {
    id: 'binary',
    name: 'Biner',
    category: 'encoding',
    badge: { tone: 'warn', text: 'Bukan enkripsi' },
    what: 'Menulis data sebagai deretan bit 0 dan 1, delapan bit per byte.',
    how: [
      'Ambil data per byte.',
      'Ubah tiap byte jadi 8 digit biner.',
      'Pisahkan tiap byte dengan spasi agar mudah dibaca.',
    ],
    example: { opId: 'binary-encode', input: 'A' },
    use: 'Belajar cara komputer menyimpan data, dan teka-teki sandi.',
    weak: 'Ukuran membengkak sekitar 8 kali lipat dan tidak ada perlindungan apa pun.',
    relatedOps: ['binary-encode', 'binary-decode'],
  },
  {
    id: 'md5',
    name: 'MD5',
    category: 'hash',
    badge: { tone: 'bad', text: 'Sudah tidak aman' },
    what: 'Hash 128 bit (32 karakter hex). Dulu sangat populer, sekarang dianggap rusak untuk keperluan keamanan.',
    how: [
      'Data dipecah jadi blok 512 bit.',
      'Tiap blok diolah dalam 4 ronde, 16 langkah per ronde.',
      'Hasil akhirnya 128 bit.',
    ],
    example: { opId: 'md5', input: 'test' },
    use: 'Checksum untuk mendeteksi file rusak saat diunduh, bukan untuk keamanan.',
    weak: 'Sudah ditemukan collision: dua data berbeda bisa menghasilkan hash yang sama. Jangan dipakai untuk password atau tanda tangan.',
    relatedOps: ['md5'],
  },
  {
    id: 'sha-1',
    name: 'SHA-1',
    category: 'hash',
    badge: { tone: 'bad', text: 'Sudah tidak aman' },
    what: 'Hash 160 bit (40 karakter hex). Pernah menjadi standar, kini ditinggalkan untuk keamanan.',
    how: [
      'Data dipecah jadi blok 512 bit.',
      'Tiap blok diolah dalam 80 langkah.',
      'Hasil akhirnya 160 bit.',
    ],
    example: { opId: 'sha-1', input: 'test' },
    use: 'Masih muncul di sistem lama dan di cara kerja Git, tapi jangan dipilih untuk sistem baru.',
    weak: 'Collision praktis sudah didemonstrasikan (serangan SHAttered, 2017). Hindari untuk tanda tangan dan keamanan.',
    relatedOps: ['sha-1'],
  },
  {
    id: 'sha-256',
    name: 'SHA-256',
    category: 'hash',
    badge: { tone: 'good', text: 'Aman dipakai' },
    what: 'Fungsi hash: mengubah data apa pun jadi sidik jari tetap sepanjang 256 bit (64 karakter hex). Prosesnya satu arah, hasilnya tidak bisa dikembalikan ke data asli.',
    how: [
      'Data dipecah jadi blok 512 bit.',
      'Tiap blok diacak lewat 64 putaran operasi bit.',
      'Hasil akhirnya digabung jadi 256 bit.',
    ],
    example: { opId: 'sha-256', input: 'test' },
    use: 'Memeriksa keutuhan file dan bahan tanda tangan digital. Untuk password, pakai fungsi khusus seperti Argon2 atau bcrypt.',
    weak: 'Kuat untuk integritas, tapi terlalu cepat untuk melindungi password: penyerang bisa mencoba miliaran tebakan per detik.',
    relatedOps: ['sha-256'],
  },
  {
    id: 'sha-512',
    name: 'SHA-512',
    category: 'hash',
    badge: { tone: 'good', text: 'Aman dipakai' },
    what: 'Saudara SHA-256 dengan hasil lebih panjang: 512 bit (128 karakter hex). Satu arah, tidak bisa dikembalikan.',
    how: [
      'Data dipecah jadi blok 1024 bit.',
      'Tiap blok diolah dalam 80 putaran memakai kata 64 bit.',
      'Hasil akhirnya digabung jadi 512 bit.',
    ],
    example: { opId: 'sha-512', input: 'test' },
    use: 'Sama seperti SHA-256; sering dipilih di sistem 64 bit karena cepat di sana.',
    weak: 'Sama seperti SHA-256, terlalu cepat untuk menyimpan password. Pakai Argon2 atau bcrypt untuk itu.',
    relatedOps: ['sha-512'],
  },
  {
    id: 'aes-gcm',
    name: 'AES-GCM',
    category: 'encryption',
    badge: { tone: 'good', text: 'Aman dipakai' },
    what: 'Enkripsi simetris modern: satu kunci untuk mengunci dan membuka. Mode GCM juga memastikan data tidak diubah orang lain. Hasil di SandiLab ditulis sebagai Base64.',
    how: [
      'Password diubah jadi kunci lewat PBKDF2 (dengan salt acak).',
      'Dibuat IV acak, berbeda untuk setiap enkripsi.',
      'AES mengenkripsi data, lalu GCM menambah tag pengecek keaslian.',
    ],
    example: {
      opId: 'aes-gcm-encrypt',
      input: 'Halo',
      params: { password: 'rahasia' },
      inputNote: 'password: rahasia',
      staticOutput: 'Deretan acak, berbeda tiap kali dienkripsi',
    },
    use: 'Melindungi pesan dan file, termasuk di HTTPS (TLS) dan penyimpanan terenkripsi.',
    weak: 'Keamanannya bergantung pada password. Password lemah mudah ditebak, dan IV tidak boleh dipakai ulang dengan kunci yang sama.',
    relatedOps: ['aes-gcm-encrypt', 'aes-gcm-decrypt'],
  },
  {
    id: 'caesar',
    name: 'Caesar dan ROT13',
    category: 'classical',
    badge: { tone: 'warn', text: 'Hanya edukasi' },
    what: 'Tiap huruf digeser sejauh k posisi di alfabet. ROT13 adalah Caesar dengan k = 13, sehingga menjalankannya dua kali mengembalikan teks semula.',
    how: [
      'Pilih angka geser k, dari 1 sampai 25.',
      'Geser tiap huruf sebanyak k. Setelah Z kembali ke A.',
      'Angka dan tanda baca dibiarkan.',
    ],
    example: { opId: 'caesar-encrypt', input: 'HALO', params: { shift: 3 }, inputNote: 'geser 3' },
    use: 'Hanya untuk belajar dan teka-teki.',
    weak: 'Hanya ada 25 kemungkinan, jadi semuanya bisa dicoba dalam sekejap.',
    relatedOps: ['caesar-encrypt', 'caesar-decrypt', 'rot13'],
  },
  {
    id: 'vigenere',
    name: 'Vigenère',
    category: 'classical',
    badge: { tone: 'warn', text: 'Hanya edukasi' },
    what: 'Cipher klasik yang memakai kata kunci berulang. Tiap huruf digeser sesuai huruf kunci di posisinya.',
    how: [
      'Ulangi kata kunci sepanjang teks.',
      'Ubah tiap huruf kunci jadi angka geser (A = 0, B = 1, dan seterusnya).',
      'Geser huruf teks sebanyak angka itu.',
    ],
    example: { opId: 'vigenere-encrypt', input: 'HALO', params: { key: 'KEY' }, inputNote: 'kunci KEY' },
    use: 'Hanya untuk belajar. Dulu dianggap tidak bisa dipecahkan.',
    weak: 'Bisa dipecahkan dengan analisis frekuensi (metode Kasiski) kalau teksnya cukup panjang.',
    relatedOps: ['vigenere-encrypt', 'vigenere-decrypt'],
  },
];

/** ID halaman Belajar untuk sebuah operasi, atau null kalau belum ada penjelasannya. */
export function learnIdForOp(opId: OpId): string | null {
  return algorithms.find((algorithm) => algorithm.relatedOps.includes(opId))?.id ?? null;
}
