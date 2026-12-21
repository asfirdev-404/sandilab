import type { Data } from '@/core/types';
import { asBufferSource, textToBytes } from '@/core/utils/bytes';

/**
 * Jumlah iterasi PBKDF2-HMAC-SHA256. Panduan OWASP saat ini sekitar 600.000
 * untuk kombinasi ini. Cek ulang angkanya sebelum rilis akhir. Mengubah angka
 * ini membuat data lama tidak bisa didekripsi, jadi kalau diubah, naikkan juga
 * AES_FORMAT_VERSION di aesGcm.ts.
 */
export const PBKDF2_ITERATIONS = 600_000;

export async function deriveAesKey(password: string, salt: Data, usage: KeyUsage[]): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', asBufferSource(textToBytes(password)), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: asBufferSource(salt), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false, // kunci tidak bisa diekspor dari memori
    usage,
  );
}
