import { ArrowDown, MessageCircle } from 'lucide-react';
import { asset, SERVER } from '../config';
import { STATS } from '../data/content';
import { CopyIP } from '../components/CopyIP';
import { PixelButton } from '../components/PixelButton';
import { PixelIcon } from '../components/PixelIcon';
import { CountUp } from '../components/Reveal';
import { formatColomboClock, useColomboClock } from '../lib/hooks';

const HERO_CHIPS = [
  { icon: 'emerald', label: 'Custom Colombo Map' },
  { icon: 'diamond', label: 'Java + Bedrock' },
  { icon: 'chest', label: 'Jobs & Heists' },
  { icon: 'skull', label: 'Gangs & Turf' },
] as const;

export function Hero() {
  const clock = useColomboClock();

  return (
    <section id="home" className="hero">
      <div className="hero__bg" aria-hidden="true">
        <video
          className="hero__video"
          src={asset('assets/videos/city.mp4')}
          poster={asset('assets/videos/city.jpg')}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
        />
        <div className="hero__shade" />
        <div className="hero__grid" />
      </div>

      <div className="hero__content container">
        <div className="hero__copy">
          <p className="hero__kicker">
            <span className="pixel-tag">LIVE THE COLOMBO LIFE</span>
          </p>
          <h1 className="hero__title">
            OWN THE
            <br />
            <span className="hero__title-accent">STREETS.</span>
          </h1>
          <p className="hero__lead">
            A GTA V-inspired Minecraft roleplay server set on a hand-built Colombo District map.
            Drive anything, hustle everything and run the city with your crew — block by block,
            from Galle Face to Mount Lavinia.
          </p>

          <div className="hero__cta">
            <PixelButton href="#whitelist" size="lg">
              Apply for Whitelist
            </PixelButton>
            <PixelButton href="#city" variant="dark" size="lg">
              Explore the City
            </PixelButton>
            <a
              className="hero__discord"
              href={SERVER.discord}
              target="_blank"
              rel="noreferrer noopener"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Join Discord
            </a>
          </div>

          <CopyIP />

          <ul className="hero__chips" aria-label="Server highlights">
            {HERO_CHIPS.map((chip) => (
              <li key={chip.label} className="hero__chip">
                <PixelIcon name={chip.icon} size={18} />
                <span>{chip.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__aside">
          <div className="hero-emblem">
            <div className="hero-emblem__ring" aria-hidden="true" />
            <div className="hero-emblem__glow" aria-hidden="true" />
            <img
              className="hero-emblem__logo"
              src={asset('logo.png')}
              alt="Koombiyo City Roleplay — Live the Colombo Life"
              width={900}
              height={900}
            />
            <span className="hero-emblem__badge hero-emblem__badge--top">
              <span className="live-dot" aria-hidden="true" />
              WHITELIST OPEN
            </span>
            <span className="hero-emblem__badge hero-emblem__badge--bottom">
              SEASON 01 • COLOMBO, SRI LANKA
            </span>
          </div>
        </div>
      </div>

      <div className="hero__bottom container">
        <div className="hero__stats">
          {STATS.map((stat) => (
            <div key={stat.label} className="hero-stat">
              <span className="hero-stat__value">
                <CountUp value={stat.value} pad={stat.pad} suffix={stat.suffix} />
              </span>
              <span className="hero-stat__label">{stat.label}</span>
            </div>
          ))}
        </div>
        <div className="hero__meta">
          <div className="hero__clock" aria-label="Current time in Colombo">
            <span className="hero__clock-label">COLOMBO TIME</span>
            <b className="hero__clock-value">{formatColomboClock(clock)}</b>
          </div>
          <a href="#city" className="hero__scroll" aria-label="Scroll to explore the city">
            <span>SCROLL TO DRIVE</span>
            <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
