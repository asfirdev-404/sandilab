import { useEffect } from 'react';
import { algorithms } from '@/content/algorithms';
import { Footer } from '@/ui/components/Footer';
import { LogoMark } from '@/ui/components/icons';
import { DecoderPage } from '@/ui/pages/DecoderPage';
import { HomePage } from '@/ui/pages/HomePage';
import { LearnPage } from '@/ui/pages/LearnPage';
import { decoderHref, homeHref, learnHref, useRoute, type Route } from '@/ui/router';

function titleFor(route: Route): string {
  switch (route.page) {
    case 'home':
      return 'SandiLab | Bongkar sandi, pahami caranya';
    case 'decoder':
      return 'Decoder | SandiLab';
    case 'learn': {
      const algorithm = algorithms.find((item) => item.id === route.id);
      return algorithm ? `${algorithm.name} | Belajar | SandiLab` : 'Belajar | SandiLab';
    }
  }
}

export function App() {
  const route = useRoute();

  useEffect(() => {
    document.title = titleFor(route);
    // Pindah halaman lewat hash tidak otomatis menggulir ke atas.
    window.scrollTo(0, 0);
  }, [route]);

  return (
    <>
      <header className="topbar">
        <nav className="topbar__pill" aria-label="Menu utama">
          <a className="brand" href={homeHref} aria-label="SandiLab, ke Beranda">
            <LogoMark />
            <span className="brand__name">SandiLab</span>
          </a>
          <div className="nav">
            <a className="nav__link" href={homeHref} aria-current={route.page === 'home' ? 'page' : undefined}>
              Beranda
            </a>
            <a className="nav__link" href={decoderHref} aria-current={route.page === 'decoder' ? 'page' : undefined}>
              Decoder
            </a>
            <a className="nav__link" href={learnHref()} aria-current={route.page === 'learn' ? 'page' : undefined}>
              Belajar
            </a>
          </div>
          {route.page !== 'decoder' && (
            <a className="btn btn--light btn--sm topbar__cta" href={decoderHref}>
              Buka Decoder
            </a>
          )}
        </nav>
      </header>
      {route.page === 'home' && <HomePage />}
      {route.page === 'decoder' && <DecoderPage />}
      {route.page === 'learn' && <LearnPage id={route.id} />}
      <Footer />
    </>
  );
}
