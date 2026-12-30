import type { ReactNode } from 'react';
import { Car, Crosshair, Plane, ShieldCheck } from 'lucide-react';
import { asset } from '../config';
import { SYSTEMS, type SystemCard } from '../data/content';
import { PixelIcon } from '../components/PixelIcon';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const ICONS: Record<SystemCard['icon'], ReactNode> = {
  Sparkles: <PixelIcon name="star" size={30} />,
  Map: <PixelIcon name="map" size={30} />,
  Car: <Car size={28} aria-hidden="true" />,
  Crosshair: <Crosshair size={28} aria-hidden="true" />,
  Crown: <PixelIcon name="crown" size={30} />,
  Briefcase: <PixelIcon name="chest" size={30} />,
  Plane: <Plane size={28} aria-hidden="true" />,
  Vault: <ShieldCheck size={28} aria-hidden="true" />,
};

export function Systems() {
  return (
    <section id="systems" className="section systems">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="WHAT'S INSIDE"
            title={
              <>
                THIS IS NOT <span className="txt-red">VANILLA.</span>
              </>
            }
            lead="Koombiyo City is a full roleplay ecosystem built on top of Minecraft — a custom island map, GTA-style systems and a community that takes the story seriously."
            right={
              <div className="sys-note">
                <PixelIcon name="emerald" size={34} />
                <div>
                  <b>Built for serious RP</b>
                  <span>No modpack to install. Just join, play and live the life.</span>
                </div>
              </div>
            }
          />
        </Reveal>

        <div className="sys-grid">
          {SYSTEMS.map((card, i) => (
            <Reveal key={card.id} delay={(i % 4) * 70} className={`sys-cell sys-cell--${card.size}`}>
              <article className={`sys-card sys-card--${card.id} ${card.bg ? 'has-bg' : ''}`}>
                {card.bg && <img className="sys-card__bg" src={asset(card.bg)} alt="" loading="lazy" />}
                <div className="sys-card__top">
                  <span className="pixel-tag">{card.tag}</span>
                  <span className="sys-card__icon">{ICONS[card.icon]}</span>
                </div>
                <h3 className="sys-card__title">{card.title}</h3>
                <p className="sys-card__desc">{card.desc}</p>
                {card.chips && (
                  <ul className="sys-card__chips">
                    {card.chips.map((chip) => (
                      <li key={chip}>{chip}</li>
                    ))}
                  </ul>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
