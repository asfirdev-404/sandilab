import { describe, expect, it } from 'vitest';
import type { OpId } from '@/core/ids';
import { registry } from '@/core/registry';
import type { ParamValues } from '@/core/types';
import { bytesToBase64, bytesToText, textToBytes } from '@/core/utils/bytes';

async function run(opId: OpId, input: string, params: ParamValues = {}) {
  return registry[opId].run(textToBytes(input), params);
}

async function runOk(opId: OpId, input: string, params: ParamValues = {}): Promise<string> {
  const result = await run(opId, input, params);
  if (!result.ok) throw new Error(`${opId} gagal: ${result.error}`);
  return bytesToText(result.data);
}

describe('encoding', () => {
  it('Base64 encode dan decode', async () => {
    expect(await runOk('base64-encode', 'Halo')).toBe('SGFsbw==');
    expect(await runOk('base64-decode', 'SGFsbyBkdW5pYSE=')).toBe('Halo dunia!');
  });

  it('Base64 aman untuk Unicode dan emoji', async () => {
    const text = 'Halo, dünya 🌍';
    expect(await runOk('base64-decode', await runOk('base64-encode', text))).toBe(text);
  });

  it('Base64 menolak input tidak valid', async () => {
    expect((await run('base64-decode', 'abc')).ok).toBe(false);
    expect((await run('base64-decode', 'ab$d')).ok).toBe(false);
    expect((await run('base64-decode', '')).ok).toBe(false);
  });

  it('Hex encode dan decode', async () => {
    expect(await runOk('hex-encode', 'Halo')).toBe('48616c6f');
    expect(await runOk('hex-decode', '48 61 6c 6f')).toBe('Halo');
    expect((await run('hex-decode', 'xyz1')).ok).toBe(false);
    expect((await run('hex-decode', 'abc')).ok).toBe(false);
  });

  it('URL encode dan decode', async () => {
    expect(await runOk('url-encode', 'a b&c')).toBe('a%20b%26c');
    expect(await runOk('url-decode', 'a%20b%26c')).toBe('a b&c');
    expect((await run('url-decode', '%zz')).ok).toBe(false);
  });

  it('Biner encode dan decode', async () => {
    expect(await runOk('binary-encode', 'A')).toBe('01000001');
    expect(await runOk('binary-decode', '01001000 01101001')).toBe('Hi');
    expect((await run('binary-decode', '0102')).ok).toBe(false);
    expect((await run('binary-decode', '0100000')).ok).toBe(false);
  });
});

describe('hash (nilai baku yang sudah diketahui)', () => {
  it('MD5', async () => {
    expect(await runOk('md5', '')).toBe('d41d8cd98f00b204e9800998ecf8427e');
    expect(await runOk('md5', 'abc')).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(await runOk('md5', 'test')).toBe('098f6bcd4621d373cade4e832627b4f6');
    expect(await runOk('md5', 'The quick brown fox jumps over the lazy dog')).toBe('9e107d9d372bb6826bd81d3542a419d6');
  });

  it('MD5 benar pada input yang melewati batas blok 64 byte', async () => {
    // 55, 56, dan 64 karakter 'a' menguji semua kasus padding.
    expect(await runOk('md5', 'a'.repeat(55))).toBe('ef1772b6dff9a122358552954ad0df65');
    expect(await runOk('md5', 'a'.repeat(56))).toBe('3b0c8ac703f828b04c6c197006d17218');
    expect(await runOk('md5', 'a'.repeat(64))).toBe('014842d480b571495a4a0363793f7367');
  });

  it('SHA-1, SHA-256, SHA-512', async () => {
    expect(await runOk('sha-1', 'abc')).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(await runOk('sha-256', 'abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(await runOk('sha-256', 'test')).toBe('9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08');
    expect(await runOk('sha-512', 'abc')).toBe(
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
    );
  });
});

describe('cipher klasik', () => {
  it('Caesar enkripsi dan dekripsi', async () => {
    expect(await runOk('caesar-encrypt', 'HALO', { shift: 3 })).toBe('KDOR');
    expect(await runOk('caesar-decrypt', 'KDOR', { shift: 3 })).toBe('HALO');
    expect(await runOk('caesar-encrypt', 'Halo, Dunia!', { shift: 3 })).toBe('Kdor, Gxqld!');
    expect(await runOk('caesar-encrypt', 'xyz', { shift: '3' })).toBe('abc');
  });

  it('Caesar menolak pergeseran tidak valid', async () => {
    for (const shift of [0, 26, -1, 2.5, 'abc', '']) {
      expect((await run('caesar-encrypt', 'x', { shift })).ok).toBe(false);
    }
  });

  it('ROT13 membalikkan dirinya sendiri', async () => {
    expect(await runOk('rot13', 'Halo')).toBe('Unyb');
    expect(await runOk('rot13', await runOk('rot13', 'Halo Dunia'))).toBe('Halo Dunia');
  });

  it('Vigenère enkripsi dan dekripsi', async () => {
    expect(await runOk('vigenere-encrypt', 'HALO', { key: 'KEY' })).toBe('REJY');
    expect(await runOk('vigenere-decrypt', 'REJY', { key: 'KEY' })).toBe('HALO');
    expect(await runOk('vigenere-encrypt', 'halo', { key: 'K-E-Y' })).toBe('rejy');
    expect(await runOk('vigenere-encrypt', 'Halo, Dunia', { key: 'KEY' })).toBe(
      await runOk('vigenere-encrypt', 'Halo, Dunia', { key: 'key' }),
    );
  });

  it('Vigenère menolak kata kunci tanpa huruf', async () => {
    expect((await run('vigenere-encrypt', 'halo', { key: '123' })).ok).toBe(false);
    expect((await run('vigenere-encrypt', 'halo', { key: '' })).ok).toBe(false);
  });
});

describe('AES-GCM', () => {
  const password = 'rahasia-123';

  it('enkripsi lalu dekripsi kembali ke teks asli', async () => {
    const encrypted = await runOk('aes-gcm-encrypt', 'Halo dunia!', { password });
    expect(encrypted).not.toContain('Halo');
    expect(await runOk('aes-gcm-decrypt', encrypted, { password })).toBe('Halo dunia!');
  });

  it('hasil berbeda tiap kali (salt dan IV acak)', async () => {
    const a = await runOk('aes-gcm-encrypt', 'Halo', { password });
    const b = await runOk('aes-gcm-encrypt', 'Halo', { password });
    expect(a).not.toBe(b);
  });

  it('menolak password salah', async () => {
    const encrypted = await runOk('aes-gcm-encrypt', 'Halo', { password });
    const result = await run('aes-gcm-decrypt', encrypted, { password: 'salah' });
    expect(result.ok).toBe(false);
  });

  it('menolak data yang diubah (autentikasi GCM)', async () => {
    const encrypted = await runOk('aes-gcm-encrypt', 'Halo', { password });
    const bytes = Uint8Array.from(atob(encrypted), (c) => c.charCodeAt(0));
    bytes[bytes.length - 1] ^= 0x01;
    const tampered = bytesToBase64(bytes);
    expect((await run('aes-gcm-decrypt', tampered, { password })).ok).toBe(false);
  });

  it('menolak password kosong dan format tidak dikenal', async () => {
    expect((await run('aes-gcm-encrypt', 'Halo', { password: '' })).ok).toBe(false);
    expect((await run('aes-gcm-decrypt', 'SGFsbw==', { password })).ok).toBe(false);
    expect((await run('aes-gcm-decrypt', 'bukan base64!', { password })).ok).toBe(false);
  });
});
