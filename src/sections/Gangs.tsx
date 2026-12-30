import type { CSSProperties, ReactNode } from 'react';
import { Anchor, Flame, MapPin, Swords } from 'lucide-react';
import { GANGS, type Gang } from '../data/content';
import { PixelButton } from '../components/PixelButton';
import { PixelIcon } from '../components/PixelIcon';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const EMBLEMS: Record<Gang['emblem'], ReactNode> = {
  Crown: <PixelIcon name="crown" size={64} />,
  Skull: <PixelIcon name="skull" size={60} />,
  Flame: <Flame size={52} aria-hidden="true" />,
  Swords: <Swords size={52} aria-hidden="true" />,
  Anchor: <Anchor size={52} aria-hidden="true" />,
};

export function Gangs({ onApplyGang }: { onApplyGang: (gangName: string) => void }) {
  return (
    <section id="gangs" className="section gangs">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="THE UNDERWORLD"
            title={
              <>
                FIVE CREWS. <span className="txt-red">ONE CITY.</span>
              </>
            }
            lead="Five crews run the streets of Colombo — each with its own turf, code and appetite for trouble. Study the dossiers, pick your flag and let staff know who you ride with in your application."
            right={
              <div className="gangs-note">
                <PixelIcon name="crown" size={34} />
                <div>
                  <b>Want to start your own crew?</b>
                  <span>Apply as independent first, then petition staff for official gang status in-city.</span>
                </div>
              </div>
            }
          />
        </Reveal>

        <div className="gangs-grid">
          {GANGS.map((gang, i) => (
            <Reveal key={gang.id} delay={(i % 3) * 80} className={`gang-cell gang-cell--${i}`}>
              <article className="gang-card" style={{ '--accent': gang.accent } as CSSProperties}>
                <div className="gang-card__emblem" aria-hidden="true">
                  {EMBLEMS[gang.emblem]}
                </div>
                <div className="gang-card__top">
                  <span className="pixel-tag">{gang.file}</span>
                  <span className={`gang-card__status gang-card__status--${gang.status === 'Recruiting' ? 'open' : gang.status === 'Selective' ? 'mid' : 'closed'}`}>
                    <span className="gang-card__status-dot" aria-hidden="true" />
                    {gang.status}
                  </span>
                </div>

                <h3 className="gang-card__name">{gang.name}</h3>
                <p className="gang-card__turf">
                  <MapPin size={14} aria-hidden="true" />
                  {gang.turf}
                </p>
                <p className="gang-card__motto">“{gang.motto}”</p>
                <p className="gang-card__desc">{gang.desc}</p>

                <ul className="gang-card__focus" aria-label="Crew focus">
                  {gang.focus.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>

                <div className="gang-card__control">
                  <div className="gang-card__control-top">
                    <span>Territory Control</span>
                    <b>{gang.control}%</b>
                  </div>
                  <div className="gang-card__bar">
                    <span style={{ width: `${gang.control}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  className="gang-card__btn"
                  onClick={() => onApplyGang(gang.name)}
                  aria-label={`Apply under the ${gang.name} flag`}
                >
                  <span>Apply under this flag</span>
                  <PixelIcon name="arrow" size={16} />
                </button>
              </article>
            </Reveal>
          ))}

          <Reveal delay={160} className="gang-cell gang-cell--cta">
            <article className="gang-cta">
              <div className="gang-cta__bg" aria-hidden="true" />
              <span className="pixel-tag">NO CREW? NO PROBLEM.</span>
              <h3 className="gang-cta__title">
                RIDE <span className="txt-red">SOLO.</span>
              </h3>
              <p className="gang-cta__desc">
                Not every legend wears a flag. Apply as an independent and build your own name — or let the city decide who you end up running with.
              </p>
              <PixelButton onClick={() => onApplyGang('Independent / Undecided')} variant="gold">
                Apply as Independent
              </PixelButton>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
