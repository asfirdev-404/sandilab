import type { Safety } from '@/core/types';

/** Warna lencana: hijau (aman), kuning (hati-hati/edukasi), merah (lemah). */
export type Tone = 'good' | 'warn' | 'bad';

export function toneForSafety(safety: Safety): Tone {
  switch (safety) {
    case 'good':
      return 'good';
    case 'educational':
      return 'warn';
    case 'weak':
      return 'bad';
  }
}

/** Label pendek di daftar operasi. */
export const SAFETY_SHORT_LABEL: Record<Safety, string> = {
  good: 'aman',
  educational: 'edukasi',
  weak: 'lemah',
};
