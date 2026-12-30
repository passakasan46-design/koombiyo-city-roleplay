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

const BASE_TITLE = 'Koombiyo City Roleplay — Live the Colombo Life';

function isAdminHash() {
  return window.location.hash.replace(/^#\/?/, '').toLowerCase() === 'admin';
}

function useAdminRoute(): boolean {
  const [admin, setAdmin] = useState<boolean>(() => isAdminHash());

  useEffect(() => {
    const onHash = () => setAdmin(isAdminHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title = admin ? 'Staff Console — Koombiyo City Roleplay' : BASE_TITLE;
    if (admin) {
      window.scrollTo(0, 0);
      return;
    }
    // Returning from the admin page: land on the requested anchor once the site remounts.
    const id = window.location.hash.replace(/^#\/?/, '');
    if (id) {
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  }, [admin]);

  return admin;
}

function scrollToSection(id: string, offset = 70) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: reduced ? 'auto' : 'smooth' });
}

export default function App() {
  const admin = useAdminRoute();
  const [prefill, setPrefill] = useState<Prefill | null>(null);

  const goWhitelist = useCallback((p: { job?: string; gang?: string }) => {
    setPrefill({ ...p, ts: Date.now() });
    requestAnimationFrame(() => scrollToSection('whitelist'));
  }, []);

  return (
    <>
      <Preloader />
      <ScrollProgress />
      <CustomCursor />

      {admin ? (
        <AdminPage />
      ) : (
        <>
          <Navbar />
          <main id="main">
            <Hero />
            <Marquee />
            <ScrollCinematic />
            <Systems />
            <CityMap />
            <Jobs onApplyJob={(job) => goWhitelist({ job })} />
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
    </>
  );
}
