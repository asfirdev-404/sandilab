import { decoderHref, homeHref, learnHref } from '@/ui/router';
import { LogoMark } from '@/ui/components/icons';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__about">
          <div className="brand brand--static">
            <LogoMark />
            <span className="brand__name">SandiLab</span>
          </div>
          <p>Prototipe alat belajar encoding, hash, dan enkripsi. Semua diproses di browser kamu.</p>
        </div>
        <nav className="footer__links" aria-label="Menu footer">
          <a href={homeHref}>Beranda</a>
          <a href={decoderHref}>Decoder</a>
          <a href={learnHref()}>Belajar</a>
        </nav>
        <p className="footer__note">
          Dibuat untuk belajar. Untuk melindungi data penting, pakai alat yang sudah diaudit dan dipelihara luas.
        </p>
      </div>
    </footer>
  );
}
