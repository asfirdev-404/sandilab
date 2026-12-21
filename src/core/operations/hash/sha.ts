import type { Operation, Safety } from '@/core/types';
import { asBufferSource, bytesToHex, textToBytes } from '@/core/utils/bytes';
import { ok } from '@/core/utils/result';

type ShaId = 'sha-1' | 'sha-256' | 'sha-512';
type ShaAlgorithm = 'SHA-1' | 'SHA-256' | 'SHA-512';

function makeShaOperation(id: ShaId, algorithm: ShaAlgorithm, safety: Safety): Operation {
  return {
    id,
    name: algorithm,
    category: 'hash',
    safety,
    params: [],
    async run(input) {
      const digest = await crypto.subtle.digest(algorithm, asBufferSource(input));
      return ok(textToBytes(bytesToHex(new Uint8Array(digest))));
    },
  };
}

export const sha1 = makeShaOperation('sha-1', 'SHA-1', 'weak');
export const sha256 = makeShaOperation('sha-256', 'SHA-256', 'good');
export const sha512 = makeShaOperation('sha-512', 'SHA-512', 'good');
