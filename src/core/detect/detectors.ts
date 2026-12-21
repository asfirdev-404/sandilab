import type { RecipeStep } from '@/core/types';
import { PLAUSIBLE_SCORE } from '@/core/detect/readability';

export type CheckResult = { ok: true } | { ok: false; reason: string };

/** Satu percobaan decode yang akan dijalankan kalau detektor cocok. */
export interface Attempt {
  step: RecipeStep;
  /** Nama pendek untuk daftar kandidat, misalnya "Base64". */
  label: string;
  /** Alasan kenapa percobaan ini masuk akal; dipakai ai/explain.ts. */
  explain: string;
  /** Hasil dengan skor di bawah ini dibuang (supaya 25 pergeseran Caesar tidak membanjiri daftar). */
  minScore: number;
}

export interface Detector {
  id: string;
  /** Nama untuk daftar "tidak cocok". */
  label: string;
  check(text: string): CheckResult;
  attempts(): Attempt[];
}

const compact = (text: string): string => text.replace(/\s+/g, '');

const base64Detector: Detector = {
  id: 'base64',
  label: 'Base64',
  check(text) {
    const clean = compact(text);
    if (clean === '') return { ok: false, reason: 'input kosong' };
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) {
      return { ok: false, reason: 'ada karakter selain huruf, angka, + / dan = di akhir' };
    }
    if (clean.length % 4 !== 0) return { ok: false, reason: 'panjangnya bukan kelipatan 4' };
    return { ok: true };
  },
  attempts: () => [
    {
      step: { opId: 'base64-decode', params: {} },
      label: 'Base64',
      explain:
        'Teks ini hanya memakai huruf, angka, tanda + dan /, serta tanda = di akhir, dan panjangnya kelipatan 4. Itu ciri khas Base64.',
      minScore: 0,
    },
  ],
};

const hexDetector: Detector = {
  id: 'hex',
  label: 'Hex',
  check(text) {
    const clean = compact(text);
    if (clean === '') return { ok: false, reason: 'input kosong' };
    if (!/^[0-9a-fA-F]+$/.test(clean)) return { ok: false, reason: 'ada karakter selain 0-9 dan a-f' };
    if (clean.length % 2 !== 0) return { ok: false, reason: 'jumlah karakternya ganjil' };
    return { ok: true };
  },
  attempts: () => [
    {
      step: { opId: 'hex-decode', params: {} },
      label: 'Hex',
      explain: 'Teks ini hanya berisi angka 0 sampai 9 dan huruf a sampai f dengan jumlah karakter genap, ciri khas Hex.',
      minScore: 0,
    },
  ],
};

const urlDetector: Detector = {
  id: 'url',
  label: 'URL encoding',
  check(text) {
    return /%[0-9a-fA-F]{2}/.test(text) ? { ok: true } : { ok: false, reason: 'tidak ada pola % diikuti dua digit hex' };
  },
  attempts: () => [
    {
      step: { opId: 'url-decode', params: {} },
      label: 'URL encoding',
      explain: 'Teks ini memuat pola % diikuti dua digit hex, ciri khas URL encoding.',
      minScore: 0,
    },
  ],
};

const binaryDetector: Detector = {
  id: 'binary',
  label: 'Biner',
  check(text) {
    const clean = compact(text);
    if (clean === '') return { ok: false, reason: 'input kosong' };
    if (!/^[01]+$/.test(clean)) return { ok: false, reason: 'ada karakter selain 0 dan 1' };
    if (clean.length % 8 !== 0) return { ok: false, reason: 'jumlah bit bukan kelipatan 8' };
    return { ok: true };
  },
  attempts: () => [
    {
      step: { opId: 'binary-decode', params: {} },
      label: 'Biner',
      explain: 'Teks ini hanya berisi 0 dan 1 dengan jumlah bit kelipatan 8, ciri khas data biner.',
      minScore: 0,
    },
  ],
};

const CAESAR_EXPLAIN =
  'Teks ini sebagian besar huruf, jadi mungkin cipher geser seperti Caesar. Aplikasi mencoba semua 25 pergeseran dan memilih yang paling terbaca.';
const ROT13_EXPLAIN = 'ROT13 menggeser tiap huruf 13 posisi dan membalikkan dirinya sendiri, jadi selalu ikut dicoba.';

const caesarDetector: Detector = {
  id: 'caesar',
  label: 'Caesar / ROT13',
  check(text) {
    const visible = compact(text);
    const letters = (visible.match(/[A-Za-z]/g) ?? []).length;
    if (letters < 3) return { ok: false, reason: 'kurang dari 3 huruf' };
    if (letters / visible.length < 0.5) return { ok: false, reason: 'kurang dari separuh karakternya huruf' };
    return { ok: true };
  },
  attempts() {
    const attempts: Attempt[] = [];
    for (let shift = 1; shift <= 25; shift++) {
      if (shift === 13) {
        attempts.push({ step: { opId: 'rot13', params: {} }, label: 'ROT13', explain: ROT13_EXPLAIN, minScore: 0 });
      } else {
        attempts.push({
          step: { opId: 'caesar-decrypt', params: { shift } },
          label: `Caesar (geser ${shift})`,
          explain: CAESAR_EXPLAIN,
          minScore: PLAUSIBLE_SCORE,
        });
      }
    }
    return attempts;
  },
};

export const detectors: readonly Detector[] = [
  base64Detector,
  hexDetector,
  urlDetector,
  binaryDetector,
  caesarDetector,
];
