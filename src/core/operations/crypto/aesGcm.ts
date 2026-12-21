import type { Operation, ParamSpec } from '@/core/types';
import { asBufferSource, base64ToBytes, bytesToBase64, bytesToText, textToBytes } from '@/core/utils/bytes';
import { readText } from '@/core/utils/params';
import { fail, ok } from '@/core/utils/result';
import { deriveAesKey } from '@/core/operations/crypto/kdf';

/*
 * Format keluaran (lalu ditulis sebagai Base64):
 *   [versi 1 byte][salt 16 byte][IV 12 byte][data terenkripsi + tag 16 byte]
 * Konstanta di bawah juga dipakai detect/autoDetect.ts untuk mengenali format ini.
 * Kalau format berubah, naikkan AES_FORMAT_VERSION.
 */
export const AES_FORMAT_VERSION = 1;
export const AES_SALT_BYTES = 16;
export const AES_IV_BYTES = 12;
export const AES_TAG_BYTES = 16;
export const AES_MIN_LENGTH = 1 + AES_SALT_BYTES + AES_IV_BYTES + AES_TAG_BYTES;

const ADDITIONAL_DATA = new Uint8Array([AES_FORMAT_VERSION]);

const PASSWORD_PARAM: ParamSpec = {
  key: 'password',
  label: 'Password',
  type: 'password',
  defaultValue: '',
  placeholder: 'Password rahasia',
};

export const aesGcmEncrypt: Operation = {
  id: 'aes-gcm-encrypt',
  name: 'AES-GCM Enkripsi',
  category: 'encryption',
  safety: 'good',
  params: [PASSWORD_PARAM],
  async run(input, params) {
    const password = readText(params.password);
    if (password === '') return fail('Isi password terlebih dahulu.');

    const salt = crypto.getRandomValues(new Uint8Array(AES_SALT_BYTES));
    const iv = crypto.getRandomValues(new Uint8Array(AES_IV_BYTES));
    const key = await deriveAesKey(password, salt, ['encrypt']);
    const encrypted = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: asBufferSource(iv), additionalData: asBufferSource(ADDITIONAL_DATA) },
        key,
        asBufferSource(input),
      ),
    );

    const packed = new Uint8Array(1 + salt.length + iv.length + encrypted.length);
    packed[0] = AES_FORMAT_VERSION;
    packed.set(salt, 1);
    packed.set(iv, 1 + salt.length);
    packed.set(encrypted, 1 + salt.length + iv.length);
    return ok(textToBytes(bytesToBase64(packed)));
  },
};

export const aesGcmDecrypt: Operation = {
  id: 'aes-gcm-decrypt',
  name: 'AES-GCM Dekripsi',
  category: 'encryption',
  safety: 'good',
  params: [PASSWORD_PARAM],
  async run(input, params) {
    const password = readText(params.password);
    if (password === '') return fail('Isi password terlebih dahulu.');

    const packed = base64ToBytes(bytesToText(input));
    if (!packed) return fail('Input bukan Base64 yang valid. Data terenkripsi harus berupa Base64.');
    if (packed.length < AES_MIN_LENGTH || packed[0] !== AES_FORMAT_VERSION) {
      return fail('Format data tidak dikenali. Pastikan data dihasilkan oleh AES-GCM Enkripsi di SandiLab.');
    }

    const salt = packed.slice(1, 1 + AES_SALT_BYTES);
    const iv = packed.slice(1 + AES_SALT_BYTES, 1 + AES_SALT_BYTES + AES_IV_BYTES);
    const encrypted = packed.slice(1 + AES_SALT_BYTES + AES_IV_BYTES);

    try {
      const key = await deriveAesKey(password, salt, ['decrypt']);
      const plain = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: asBufferSource(iv), additionalData: asBufferSource(ADDITIONAL_DATA) },
        key,
        asBufferSource(encrypted),
      );
      return ok(new Uint8Array(plain));
    } catch {
      return fail('Password salah atau data sudah berubah.');
    }
  },
};
