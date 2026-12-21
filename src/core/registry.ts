import { OP_IDS, type OpId } from '@/core/ids';
import type { Operation } from '@/core/types';
import { base64Decode, base64Encode } from '@/core/operations/encoding/base64';
import { hexDecode, hexEncode } from '@/core/operations/encoding/hex';
import { urlDecode, urlEncode } from '@/core/operations/encoding/url';
import { binaryDecode, binaryEncode } from '@/core/operations/encoding/binary';
import { md5 } from '@/core/operations/hash/md5';
import { sha1, sha256, sha512 } from '@/core/operations/hash/sha';
import { aesGcmDecrypt, aesGcmEncrypt } from '@/core/operations/crypto/aesGcm';
import { caesarDecrypt, caesarEncrypt, rot13 } from '@/core/operations/classical/caesar';
import { vigenereDecrypt, vigenereEncrypt } from '@/core/operations/classical/vigenere';

/**
 * Bertipe Record<OpId, Operation>: kalau ID ditambah di ids.ts tapi belum
 * didaftarkan di sini (atau sebaliknya), TypeScript langsung error.
 */
export const registry: Record<OpId, Operation> = {
  'base64-encode': base64Encode,
  'base64-decode': base64Decode,
  'hex-encode': hexEncode,
  'hex-decode': hexDecode,
  'url-encode': urlEncode,
  'url-decode': urlDecode,
  'binary-encode': binaryEncode,
  'binary-decode': binaryDecode,
  md5,
  'sha-1': sha1,
  'sha-256': sha256,
  'sha-512': sha512,
  'aes-gcm-encrypt': aesGcmEncrypt,
  'aes-gcm-decrypt': aesGcmDecrypt,
  'caesar-encrypt': caesarEncrypt,
  'caesar-decrypt': caesarDecrypt,
  rot13,
  'vigenere-encrypt': vigenereEncrypt,
  'vigenere-decrypt': vigenereDecrypt,
};

/** Daftar operasi berurutan sesuai OP_IDS (dipakai UI). */
export const operationList: readonly Operation[] = OP_IDS.map((id) => registry[id]);
