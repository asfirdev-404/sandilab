import type { Data } from '@/core/types';
import { tryBytesToText } from '@/core/utils/bytes';
import { COMMON_WORDS } from '@/core/detect/wordlist';

/** Skor minimal agar hasil dianggap "mungkin benar". Dipakai detektor dan penjelasan. */
export const PLAUSIBLE_SCORE = 40;
/** Skor minimal agar hasil dianggap "jelas terbaca". Dipakai auto-detect dan penjelasan. */
export const READABLE_SCORE = 70;

const LETTER = /\p{L}/u;

function isPrintable(char: string): boolean {
  const code = char.codePointAt(0) ?? 0;
  return (code >= 32 && code !== 127) || code === 9 || code === 10 || code === 13;
}

function printableByteRatio(data: Data): number {
  let printable = 0;
  for (const byte of data) {
    if ((byte >= 32 && byte <= 126) || byte === 9 || byte === 10 || byte === 13) printable++;
  }
  return printable / data.length;
}

/**
 * Menilai seberapa mirip data dengan teks manusia, 0 sampai 100.
 * Sinyal: karakter yang bisa dicetak, kecocokan kata umum, rasio vokal,
 * huruf besar yang janggal di tengah kata, dan adanya spasi.
 * Teks tanpa satu pun kata dikenal dibatasi maksimal 35.
 */
export function readability(data: Data): number {
  if (data.length === 0) return 0;

  const text = tryBytesToText(data);
  if (text === null) return Math.round(printableByteRatio(data) * 10);

  const chars = Array.from(text);
  const printable = chars.filter(isPrintable).length / chars.length;
  if (printable < 0.95) return Math.round(printable * 15);

  const letters = chars.filter((char) => LETTER.test(char));
  if (letters.length === 0) return 10;

  const tokens = text.split(/[^\p{L}]+/u).filter((token) => token.length >= 2);
  const tokenLetters = tokens.reduce((sum, token) => sum + token.length, 0);
  const knownLetters = tokens.reduce(
    (sum, token) => (COMMON_WORDS.has(token.toLowerCase()) ? sum + token.length : sum),
    0,
  );
  const wordHit = tokenLetters > 0 ? knownLetters / tokenLetters : 0;

  const vowels = letters.filter((char) => /[aeiou]/i.test(char)).length;
  const vowelScore = Math.max(0, 1 - Math.abs(vowels / letters.length - 0.4) / 0.3);

  let oddUppercase = 0;
  for (const token of tokens) {
    if (token === token.toUpperCase()) continue; // KATA KAPITAL SEMUA dianggap wajar
    for (let i = 1; i < token.length; i++) {
      if (token.charAt(i) !== token.charAt(i).toLowerCase()) oddUppercase++;
    }
  }
  const noise = tokenLetters > 0 ? oddUppercase / tokenLetters : 0;

  const hasSpace = /\s/.test(text.trim()) ? 1 : 0;

  const raw = 100 * (0.5 * wordHit + 0.2 * vowelScore + 0.15 * (1 - noise) + 0.15 * hasSpace);
  const score = wordHit > 0 ? raw : Math.min(raw, 35);
  return Math.round(Math.max(0, Math.min(100, score)));
}
