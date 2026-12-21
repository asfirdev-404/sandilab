import type { Operation } from '@/core/types';
import { bytesToHex, bytesToText, hexToBytes, textToBytes } from '@/core/utils/bytes';
import { fail, ok } from '@/core/utils/result';

export const hexEncode: Operation = {
  id: 'hex-encode',
  name: 'Ke Hex',
  category: 'encoding',
  safety: null,
  params: [],
  async run(input) {
    return ok(textToBytes(bytesToHex(input)));
  },
};

export const hexDecode: Operation = {
  id: 'hex-decode',
  name: 'Dari Hex',
  category: 'encoding',
  safety: null,
  params: [],
  async run(input) {
    const bytes = hexToBytes(bytesToText(input));
    return bytes ? ok(bytes) : fail('Input bukan Hex yang valid (hanya 0-9 dan a-f, jumlah karakter genap).');
  },
};
