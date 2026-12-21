import type { Operation } from '@/core/types';
import { bytesToText, textToBytes } from '@/core/utils/bytes';
import { fail, ok } from '@/core/utils/result';

export const urlEncode: Operation = {
  id: 'url-encode',
  name: 'Ke URL encoding',
  category: 'encoding',
  safety: null,
  params: [],
  async run(input) {
    return ok(textToBytes(encodeURIComponent(bytesToText(input))));
  },
};

export const urlDecode: Operation = {
  id: 'url-decode',
  name: 'Dari URL encoding',
  category: 'encoding',
  safety: null,
  params: [],
  async run(input) {
    try {
      return ok(textToBytes(decodeURIComponent(bytesToText(input))));
    } catch {
      return fail('Pola % tidak valid. Setiap % harus diikuti dua digit hex.');
    }
  },
};
