import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Nav from './Nav.jsx';
import Footer from './Footer.jsx';
import { DonateProvider } from './DonateContext.jsx';

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();

  // New page: start at the top, or at the #section in the link.
  // Pages load lazily, so the #section may appear a few frames after navigation.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!hash) return undefined;
    const id = decodeURIComponent(hash.slice(1));
    let frame = 0;
    let tries = 0;
    const seek = () => {
      const target = document.getElementById(id);
      if (target) target.scrollIntoView();
      else if (tries++ < 120) frame = requestAnimationFrame(seek);
    };
    seek();
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return (
    <DonateProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </DonateProvider>
  );
}
