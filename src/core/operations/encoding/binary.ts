import type { Operation } from '@/core/types';
import { bytesToText, textToBytes } from '@/core/utils/bytes';
import { fail, ok } from '@/core/utils/result';

export const binaryEncode: Operation = {
  id: 'binary-encode',
  name: 'Ke Biner',
  category: 'encoding',
  safety: null,
  params: [],
  async run(input) {
    const groups = Array.from(input, (byte) => byte.toString(2).padStart(8, '0'));
    return ok(textToBytes(groups.join(' ')));
  },
};

export const binaryDecode: Operation = {
  id: 'binary-decode',
  name: 'Dari Biner',
  category: 'encoding',
  safety: null,
  params: [],
  async run(input) {
    const clean = bytesToText(input).replace(/\s+/g, '');
    if (clean.length === 0 || !/^[01]+$/.test(clean)) {
      return fail('Input biner hanya boleh berisi 0 dan 1.');
    }
    if (clean.length % 8 !== 0) {
      return fail('Jumlah bit harus kelipatan 8 (satu byte = 8 bit).');
    }
    const out = new Uint8Array(clean.length / 8);
    for (let i = 0; i < out.length; i++) {
      out[i] = parseInt(clean.slice(i * 8, i * 8 + 8), 2);
    }
    return ok(out);
  },
};
