import { useCallback, useEffect, useState } from 'react';
import { Preloader } from './components/Preloader';
import { BackToTop, ScrollProgress } from './components/ScrollUI';
import { CustomCursor } from './components/CustomCursor';
import { Toaster } from './components/Toaster';
import { Navbar } from './components/Navbar';
import { Hero } from './sections/Hero';
import { Marquee } from './sections/Marquee';
import { ScrollCinematic } from './sections/ScrollCinematic';
import { Systems } from './sections/Systems';
import { CityMap } from './sections/CityMap';
import { Jobs } from './sections/Jobs';
import { Garage } from './sections/Garage';
import { Arsenal } from './sections/Arsenal';
import { Gangs } from './sections/Gangs';
import { Events } from './sections/Events';
import { Whitelist, type Prefill } from './sections/Whitelist';
import { Faq } from './sections/Faq';
import { FinalCta } from './sections/FinalCta';
import { Footer } from './sections/Footer';
import { AdminPage } from './pages/AdminPage';
import { StorePage } from './pages/StorePage';
import { AuthProvider } from './lib/auth';

const BASE_TITLE = 'Koombiyo City Roleplay — Live the Colombo Life';

type Route = 'site' | 'admin' | 'store';

function routeFromHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (h === 'admin') return 'admin';
  if (h === 'store') return 'store';
  return 'site';
}

function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => routeFromHash());

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title =
      route === 'admin'
        ? 'Staff Console — Koombiyo City Roleplay'
        : route === 'store'
          ? 'City Store — Koombiyo City Roleplay'
          : BASE_TITLE;

    if (route !== 'site') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }
    // Returning from a sub-page: land on the requested anchor once the site remounts.
    const id = window.location.hash.replace(/^#\/?/, '');
    if (id) {
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
    }
  }, [route]);

  return route;
}

function scrollToSection(id: string, offset = 70) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: reduced ? 'auto' : 'smooth' });
}

export default function App() {
  const route = useRoute();
  const [prefill, setPrefill] = useState<Prefill | null>(null);

  const goWhitelist = useCallback((p: { jobId?: string; gang?: string }) => {
    setPrefill({ ...p, ts: Date.now() });
    requestAnimationFrame(() => scrollToSection('whitelist'));
  }, []);

  return (
    <AuthProvider>
      <Preloader />
      {route === 'site' && <ScrollProgress />}
      <CustomCursor />

      {route === 'admin' ? (
        <AdminPage />
      ) : route === 'store' ? (
        <StorePage />
      ) : (
        <>
          <Navbar />
          <main id="main">
            <Hero />
            <Marquee />
            <ScrollCinematic />
            <Systems />
            <CityMap />
            <Jobs onApplyJob={(jobId) => goWhitelist({ jobId })} />
            <Garage />
            <Arsenal />
            <Gangs onApplyGang={(gang) => goWhitelist({ gang })} />
            <Events />
            <Whitelist prefill={prefill} />
            <Faq />
            <FinalCta />
          </main>
          <Footer />
          <BackToTop />
        </>
      )}

      <Toaster />
    </AuthProvider>
  );
}
