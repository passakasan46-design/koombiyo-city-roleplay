import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { asset, SERVER } from '../config';
import { useBodyLock } from '../lib/hooks';
import { CopyIP } from './CopyIP';
import { PixelButton } from './PixelButton';

export const NAV_LINKS = [
  { id: 'city', label: 'The City' },
  { id: 'map', label: 'Map' },
  { id: 'jobs', label: 'Jobs' },
  { id: 'garage', label: 'Garage' },
  { id: 'gangs', label: 'Gangs' },
  { id: 'whitelist', label: 'Whitelist' },
  { id: 'faq', label: 'FAQ' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  useBodyLock(open);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      const marker = window.innerHeight * 0.4;
      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= marker) current = link.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1120) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="nav__inner container">
        <a className="nav__brand" href="#home" onClick={close} aria-label="Koombiyo City Roleplay — home">
          <img src={asset('logo.png')} alt="" className="nav__logo" width={46} height={46} />
          <span className="nav__brand-text">
            <span className="nav__brand-name">KOOMBIYO CITY</span>
            <span className="nav__brand-sub">ROLEPLAY</span>
          </span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={`nav__link ${active === link.id ? 'is-active' : ''}`}
              aria-current={active === link.id ? 'true' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <CopyIP compact />
          <PixelButton href="#whitelist" size="sm" className="nav__apply">
            Apply
          </PixelButton>
          <button
            type="button"
            className="nav__burger"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          </button>
        </div>
      </div>
      </header>

      {open && (
        <div id="mobile-menu" className="nav-mobile">
          <nav className="nav-mobile__links" aria-label="Mobile">
            {NAV_LINKS.map((link, i) => (
              <a key={link.id} href={`#${link.id}`} className="nav-mobile__link" onClick={close}>
                <span className="nav-mobile__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="nav-mobile__label">{link.label}</span>
                <span className="nav-mobile__arrow" aria-hidden="true">→</span>
              </a>
            ))}
          </nav>
          <div className="nav-mobile__foot">
            <CopyIP compact />
            <PixelButton href="#whitelist" onClick={close} className="nav-mobile__cta">
              Apply for Whitelist
            </PixelButton>
            <a className="nav-mobile__discord" href={SERVER.discord} target="_blank" rel="noreferrer noopener">
              Join the Discord community
            </a>
          </div>
        </div>
      )}
    </>
  );
}
