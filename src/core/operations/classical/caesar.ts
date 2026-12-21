import type { Operation, ParamSpec } from '@/core/types';
import { bytesToText, textToBytes } from '@/core/utils/bytes';
import { readInt } from '@/core/utils/params';
import { fail, ok } from '@/core/utils/result';

/** Geser huruf Latin A-Z dan a-z; karakter lain dibiarkan. */
export function shiftText(text: string, shift: number): string {
  const k = ((shift % 26) + 26) % 26;
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) out += String.fromCharCode(((code - 65 + k) % 26) + 65);
    else if (code >= 97 && code <= 122) out += String.fromCharCode(((code - 97 + k) % 26) + 97);
    else out += ch;
  }
  return out;
}

const SHIFT_PARAM: ParamSpec = {
  key: 'shift',
  label: 'Pergeseran',
  type: 'number',
  defaultValue: 3,
  min: 1,
  max: 25,
};

export const caesarEncrypt: Operation = {
  id: 'caesar-encrypt',
  name: 'Caesar Enkripsi',
  category: 'classical',
  safety: 'educational',
  params: [SHIFT_PARAM],
  async run(input, params) {
    const shift = readInt(params.shift, 1, 25, 'Pergeseran');
    if (!shift.ok) return fail(shift.error);
    return ok(textToBytes(shiftText(bytesToText(input), shift.value)));
  },
};

export const caesarDecrypt: Operation = {
  id: 'caesar-decrypt',
  name: 'Caesar Dekripsi',
  category: 'classical',
  safety: 'educational',
  params: [SHIFT_PARAM],
  async run(input, params) {
    const shift = readInt(params.shift, 1, 25, 'Pergeseran');
    if (!shift.ok) return fail(shift.error);
    return ok(textToBytes(shiftText(bytesToText(input), -shift.value)));
  },
};

export const rot13: Operation = {
  id: 'rot13',
  name: 'ROT13',
  category: 'classical',
  safety: 'educational',
  params: [],
  async run(input) {
    return ok(textToBytes(shiftText(bytesToText(input), 13)));
  },
};
