import type { Candidate } from '@/core/detect/autoDetect';
import { PLAUSIBLE_SCORE, READABLE_SCORE } from '@/core/detect/readability';

/*
 * Penjelasan tingkat 1: disusun dari template, tanpa LLM, jadi selalu jalan
 * dan tidak mengirim data ke mana pun. Alasan per langkah datang dari
 * detect/detectors.ts (Attempt.explain); kalimat penilaian di bawah mengikuti
 * konstanta skor di detect/readability.ts.
 */

export function verdictFor(score: number): string {
  if (score >= READABLE_SCORE) {
    return 'Setelah didekode, hasilnya berupa teks yang bisa dibaca, jadi skornya tinggi.';
  }
  if (score >= PLAUSIBLE_SCORE) {
    return 'Hasilnya agak terbaca, tapi belum meyakinkan. Bandingkan dengan kandidat lain.';
  }
  return 'Hasilnya masih berupa deretan acak tanpa kata yang dikenal, jadi skornya rendah dan kemungkinan ini bukan jenis yang tepat.';
}

export function explainCandidate(candidate: Candidate): string {
  const reasons =
    candidate.reasons.length > 1
      ? candidate.reasons.map((reason, index) => `Langkah ${index + 1}: ${reason}`)
      : candidate.reasons;
  return [...reasons, verdictFor(candidate.score)].join(' ');
}

export function explainManualRecipe(stepCount: number): string {
  if (stepCount === 0) {
    return 'Belum ada langkah di resep, jadi output sama dengan input. Pilih operasi di daftar kiri atau gunakan tebakan otomatis.';
  }
  return 'Kamu memakai resep buatan sendiri. Output di atas adalah hasil menjalankan langkah-langkah di panel Resep, dari atas ke bawah.';
}
