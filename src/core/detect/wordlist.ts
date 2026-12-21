/*
 * Kamus kecil kata umum (Indonesia + Inggris) untuk menilai keterbacaan.
 * Hanya kata dengan 3 huruf atau lebih, supaya kata pendek tidak kebetulan
 * cocok pada teks acak. Boleh ditambah; makin lengkap, makin akurat.
 */
const INDONESIAN =
  'halo hai apa kamu saya aku yang dan dari ini itu untuk dengan adalah tidak ada akan bisa sudah belum dunia ' +
  'selamat pagi siang sore malam terima kasih rahasia pesan kata sandi kunci sama kita kami mereka dia anda mau ' +
  'ingin bukan atau juga lagi karena agar jika maka saat hari nama belajar sekolah kuliah teman tugas kelompok ' +
  'dosen guru aman keamanan data enkripsi hasil contoh tulis baca buka tutup masuk keluar baik buruk besar kecil ' +
  'baru lama cepat lambat satu dua tiga empat lima enam tujuh delapan sembilan sepuluh';

const ENGLISH =
  'hello world the and you are this that with for not have was will can secret message key password test flag ' +
  'good morning night thank thanks please what when where who how why from into your our they them his her its ' +
  'but all any one two three four five six seven eight nine ten data hidden code text input output';

export const COMMON_WORDS: ReadonlySet<string> = new Set(
  `${INDONESIAN} ${ENGLISH}`.split(' ').filter((word) => word.length >= 3),
);
