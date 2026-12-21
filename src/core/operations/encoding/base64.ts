import type { Operation } from '@/core/types';
import { base64ToBytes, bytesToBase64, bytesToText, textToBytes } from '@/core/utils/bytes';
import { fail, ok } from '@/core/utils/result';

export const base64Encode: Operation = {
  id: 'base64-encode',
  name: 'Ke Base64',
  category: 'encoding',
  safety: null,
  params: [],
  async run(input) {
    return ok(textToBytes(bytesToBase64(input)));
  },
};

export const base64Decode: Operation = {
  id: 'base64-decode',
  name: 'Dari Base64',
  category: 'encoding',
  safety: null,
  params: [],
  async run(input) {
    const bytes = base64ToBytes(bytesToText(input));
    return bytes ? ok(bytes) : fail('Input bukan Base64 yang valid (cek karakter dan panjangnya).');
  },
};
