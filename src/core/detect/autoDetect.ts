import { runRecipe } from '@/core/recipe';
import type { Data, RecipeStep } from '@/core/types';
import { AES_FORMAT_VERSION, AES_MIN_LENGTH } from '@/core/operations/crypto/aesGcm';
import { detectors } from '@/core/detect/detectors';
import { PLAUSIBLE_SCORE, READABLE_SCORE, readability } from '@/core/detect/readability';
import { base64ToBytes, bytesToHex, bytesToText, textToBytes, tryBytesToText } from '@/core/utils/bytes';

/** Batas agar browser tidak hang; lebih panjang dari ini hanya mendapat petunjuk. */
export const MAX_INPUT_CHARS = 20_000;
/** Berapa lapis encoding yang dicoba (misalnya Base64 di dalam Hex). */
export const MAX_DEPTH = 3;
const BEAM_WIDTH = 3;
const MAX_RESULTS = 5;

const HASH_NAMES: Readonly<Record<number, string>> = { 32: 'MD5', 40: 'SHA-1', 64: 'SHA-256', 128: 'SHA-512' };

export interface Candidate {
  steps: RecipeStep[];
  labels: string[];
  /** Alasan tiap langkah, sejajar dengan steps. */
  reasons: string[];
  output: Data;
  score: number;
}

export interface Hint {
  kind: 'plaintext' | 'hash' | 'encrypted' | 'info';
  message: string;
}

export interface Rejected {
  label: string;
  reason: string;
}

export interface AutoDetectResult {
  candidates: Candidate[];
  hints: Hint[];
  rejected: Rejected[];
}

const byScore = (a: Candidate, b: Candidate): number => b.score - a.score || a.steps.length - b.steps.length;

function buildInputHints(trimmed: string): Hint[] {
  const hints: Hint[] = [];

  if (readability(textToBytes(trimmed)) >= READABLE_SCORE) {
    hints.push({ kind: 'plaintext', message: 'Input ini sudah terlihat seperti teks biasa yang bisa dibaca.' });
  }

  const hashName = HASH_NAMES[trimmed.length];
  if (hashName && /^[0-9a-fA-F]+$/.test(trimmed)) {
    hints.push({
      kind: 'hash',
      message: `Panjangnya ${trimmed.length} karakter hex, cocok dengan ${hashName}. Hash bersifat satu arah, jadi tidak bisa di-decode.`,
    });
  }

  const packed = base64ToBytes(trimmed);
  if (packed && packed.length >= AES_MIN_LENGTH && packed[0] === AES_FORMAT_VERSION && tryBytesToText(packed) === null) {
    hints.push({
      kind: 'encrypted',
      message:
        'Data ini cocok dengan format AES-GCM buatan SandiLab. Tambahkan operasi "AES-GCM Dekripsi" ke resep dan masukkan passwordnya.',
    });
  }

  return hints;
}

/**
 * Mencoba semua detektor, menilai tiap hasil, dan menelusuri lapisan berikutnya
 * (beam search). Hasil didekode oleh kode, bukan ditebak: skor hanya
 * menentukan urutan.
 */
export async function autoDetect(input: string): Promise<AutoDetectResult> {
  const trimmed = input.trim();
  if (trimmed === '') return { candidates: [], hints: [], rejected: [] };

  if (trimmed.length > MAX_INPUT_CHARS) {
    return {
      candidates: [],
      hints: [
        {
          kind: 'info',
          message: `Input terlalu panjang untuk auto-detect (maksimal ${MAX_INPUT_CHARS.toLocaleString('id-ID')} karakter). Pilih operasi secara manual.`,
        },
      ],
      rejected: [],
    };
  }

  const rootData = textToBytes(trimmed);
  const root: Candidate = { steps: [], labels: [], reasons: [], output: rootData, score: readability(rootData) };

  const found: Candidate[] = [];
  const rejected: Rejected[] = [];
  const seen = new Set<string>([bytesToHex(rootData)]);
  let frontier: Candidate[] = [root];

  for (let depth = 0; depth < MAX_DEPTH && frontier.length > 0; depth++) {
    const next: Candidate[] = [];

    for (const node of frontier) {
      // Hasil yang sudah jelas terbaca tidak perlu didekode lagi.
      if (node.steps.length > 0 && node.score >= READABLE_SCORE) continue;

      const text = bytesToText(node.output);
      for (const detector of detectors) {
        const check = detector.check(text);
        if (!check.ok) {
          if (depth === 0) rejected.push({ label: detector.label, reason: check.reason });
          continue;
        }

        for (const attempt of detector.attempts()) {
          const run = await runRecipe([attempt.step], node.output);
          if (!run.ok) continue;

          const key = bytesToHex(run.data);
          if (seen.has(key)) continue;
          seen.add(key);

          const score = readability(run.data);
          if (score < attempt.minScore) continue;

          const candidate: Candidate = {
            steps: [...node.steps, attempt.step],
            labels: [...node.labels, attempt.label],
            reasons: [...node.reasons, attempt.explain],
            output: run.data,
            score,
          };
          // Hasil berlapis (2 langkah atau lebih) baru layak ditampilkan kalau terbaca.
          // Yang tidak terbaca tetap ditelusuri lebih dalam (misalnya Base64 di dalam
          // Base64), tapi tidak masuk daftar supaya tidak penuh kandidat sampah.
          if (candidate.steps.length < 2 || score >= PLAUSIBLE_SCORE) found.push(candidate);
          next.push(candidate);
        }
      }
    }

    frontier = next.sort(byScore).slice(0, BEAM_WIDTH);
  }

  const candidates = found.sort(byScore).slice(0, MAX_RESULTS);
  const hints = buildInputHints(trimmed);

  const best = candidates[0];
  if (best && best.score < PLAUSIBLE_SCORE && best.output.length >= 16 && tryBytesToText(best.output) === null) {
    hints.push({
      kind: 'encrypted',
      message: 'Hasil decode berupa byte acak, bukan teks. Data ini mungkin terenkripsi atau terkompresi dan butuh kunci.',
    });
  }

  return { candidates, hints, rejected };
}
