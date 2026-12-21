import { describe, expect, it } from 'vitest';
import { decoderHref, homeHref, learnHref, parseHash } from '@/ui/router';

describe('router (hash)', () => {
  it('alamat kosong dan "#/" membuka Beranda', () => {
    expect(parseHash('')).toEqual({ page: 'home' });
    expect(parseHash('#')).toEqual({ page: 'home' });
    expect(parseHash('#/')).toEqual({ page: 'home' });
  });

  it('#/decoder membuka Decoder', () => {
    expect(parseHash('#/decoder')).toEqual({ page: 'decoder' });
  });

  it('#/belajar membuka Belajar, dengan atau tanpa ID entri', () => {
    expect(parseHash('#/belajar')).toEqual({ page: 'learn', id: null });
    expect(parseHash('#/belajar/sha-256')).toEqual({ page: 'learn', id: 'sha-256' });
  });

  it('alamat tidak dikenal kembali ke Beranda', () => {
    expect(parseHash('#/entah-apa')).toEqual({ page: 'home' });
  });

  it('tautan yang dibuat helper dibaca balik ke halaman yang sama', () => {
    expect(parseHash(homeHref)).toEqual({ page: 'home' });
    expect(parseHash(decoderHref)).toEqual({ page: 'decoder' });
    expect(parseHash(learnHref())).toEqual({ page: 'learn', id: null });
    expect(parseHash(learnHref('aes-gcm'))).toEqual({ page: 'learn', id: 'aes-gcm' });
  });
});
