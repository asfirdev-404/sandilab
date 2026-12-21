/**
 * Satu-satunya daftar ID operasi. Semua file lain (registry, detektor, konten
 * halaman Belajar, tes) memakai tipe OpId dari sini, sehingga kalau ID
 * ditambah atau diubah di sini, TypeScript langsung menandai file yang belum
 * mengikuti. Lihat docs/PETA-DEPENDENSI.md.
 */
export const OP_IDS = [
  'base64-encode',
  'base64-decode',
  'hex-encode',
  'hex-decode',
  'url-encode',
  'url-decode',
  'binary-encode',
  'binary-decode',
  'md5',
  'sha-1',
  'sha-256',
  'sha-512',
  'aes-gcm-encrypt',
  'aes-gcm-decrypt',
  'caesar-encrypt',
  'caesar-decrypt',
  'rot13',
  'vigenere-encrypt',
  'vigenere-decrypt',
] as const;

export type OpId = (typeof OP_IDS)[number];
