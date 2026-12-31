import { asset, SERVER } from '../config';
import { CopyIP } from '../components/CopyIP';
import { PixelIcon } from '../components/PixelIcon';
import { NAV_LINKS } from '../components/Navbar';

function DiscordIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
    </svg>
  );
}

function TiktokIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

const SOCIALS = [
  { label: 'Discord', href: SERVER.discord, icon: <DiscordIcon /> },
  { label: 'YouTube', href: SERVER.youtube, icon: <YoutubeIcon /> },
  { label: 'TikTok', href: SERVER.tiktok, icon: <TiktokIcon /> },
  { label: 'Instagram', href: SERVER.instagram, icon: <InstagramIcon /> },
];

const EXPLORE = [{ id: 'home', label: 'Home' }, ...NAV_LINKS, { id: 'events', label: 'Events' }];

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__glow" aria-hidden="true" />
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <a href="#home" className="footer__brand-link" aria-label="Koombiyo City Roleplay — back to top">
              <img src={asset('logo.png')} alt="" width={64} height={64} loading="lazy" />
              <span>
                <b>KOOMBIYO CITY</b>
                <i>ROLEPLAY SERVER</i>
              </span>
            </a>
            <p>
              A GTA V-inspired Minecraft roleplay server built on a custom Colombo District map. Cars, guns,
              helicopters, gangs, jobs — {SERVER.tagline}
            </p>
            <div className="footer__socials">
              {SOCIALS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={`${SERVER.shortName} on ${s.label}`} title={s.label}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <nav className="footer__col" aria-label="Explore">
            <h4>Explore</h4>
            <ul>
              {EXPLORE.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="footer__col footer__col--server">
            <h4>Server Info</h4>
            <div className="footer__ip">
              <CopyIP />
            </div>
            <ul className="footer__meta">
              <li>
                <span>Version</span>
                <b>{SERVER.version}</b>
              </li>
              <li>
                <span>Region</span>
                <b>{SERVER.region}</b>
              </li>
              <li>
                <span>Season</span>
                <b>{SERVER.season}</b>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h4>Community</h4>
            <ul>
              <li>
                <a href={SERVER.discord} target="_blank" rel="noreferrer">
                  Discord
                </a>
              </li>
              <li>
                <a href="#store">City Store</a>
              </li>
              <li>
                <a href="#whitelist">Whitelist Application</a>
              </li>
              <li>
                <a href="#faq">Rules &amp; FAQ</a>
              </li>
              <li>
                <a href="#admin" className="footer__staff">
                  <PixelIcon name="compass" size={16} /> Staff Panel
                </a>
              </li>
            </ul>
            <div className="footer__open">
              <span className="live-dot" aria-hidden="true" />
              Whitelist Open — Season 01
            </div>
          </div>
        </div>

        <div className="footer__disclaimer">
          <p>
            Koombiyo City Roleplay is an independent fan-made Minecraft community. Not affiliated with, endorsed by or
            associated with Mojang Studios, Microsoft or Take-Two Interactive. “Grand Theft Auto V” is a trademark of
            Take-Two Interactive Software, Inc. — referenced only as inspiration for our roleplay systems. Server
            details on this site are placeholders for the demo build.
          </p>
        </div>

        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Koombiyo City Roleplay. All rights reserved.</span>
          <span className="footer__credit">made by dev - Pasan</span>
        </div>
      </div>
    </footer>
  );
}
