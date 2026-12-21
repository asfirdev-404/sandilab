import type { Operation, ParamSpec } from '@/core/types';
import { bytesToText, textToBytes } from '@/core/utils/bytes';
import { readText } from '@/core/utils/params';
import { fail, ok } from '@/core/utils/result';

const KEY_PARAM: ParamSpec = {
  key: 'key',
  label: 'Kata kunci',
  type: 'text',
  defaultValue: 'KUNCI',
  placeholder: 'Huruf A-Z',
};

/** Ambil huruf A-Z dari kata kunci sebagai angka geser (A = 0). Karakter lain diabaikan. */
function keyShifts(key: string): number[] {
  const shifts: number[] = [];
  for (const ch of key.toLowerCase()) {
    const code = ch.charCodeAt(0);
    if (code >= 97 && code <= 122) shifts.push(code - 97);
  }
  return shifts;
}

function transform(text: string, shifts: number[], direction: 1 | -1): string {
  let out = '';
  let index = 0;
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    const isUpper = code >= 65 && code <= 90;
    const isLower = code >= 97 && code <= 122;
    if (!isUpper && !isLower) {
      out += ch;
      continue;
    }
    const base = isUpper ? 65 : 97;
    const shift = shifts[index % shifts.length] * direction;
    out += String.fromCharCode((((code - base + shift) % 26) + 26) % 26 + base);
    index++;
  }
  return out;
}

function makeVigenere(id: 'vigenere-encrypt' | 'vigenere-decrypt', name: string, direction: 1 | -1): Operation {
  return {
    id,
    name,
    category: 'classical',
    safety: 'educational',
    params: [KEY_PARAM],
    async run(input, params) {
      const shifts = keyShifts(readText(params.key));
      if (shifts.length === 0) return fail('Kata kunci harus berisi minimal satu huruf A-Z.');
      return ok(textToBytes(transform(bytesToText(input), shifts, direction)));
    },
  };
}

export const vigenereEncrypt = makeVigenere('vigenere-encrypt', 'Vigenère Enkripsi', 1);
export const vigenereDecrypt = makeVigenere('vigenere-decrypt', 'Vigenère Dekripsi', -1);
