import type { CSSProperties } from 'react';
import { CalendarDays, Clock3, Trophy } from 'lucide-react';
import { EVENTS } from '../data/content';
import { useNextEvent } from '../lib/hooks';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

function pad2(n: number) {
  return String(Math.max(0, n)).padStart(2, '0');
}

export function Events() {
  const { event: next, remainingMs } = useNextEvent(EVENTS);

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const units: { label: string; value: string }[] = [
    { label: 'Days', value: pad2(days) },
    { label: 'Hours', value: pad2(hours) },
    { label: 'Mins', value: pad2(minutes) },
    { label: 'Secs', value: pad2(seconds) },
  ];

  return (
    <section id="events" className="section events">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="CITY CALENDAR"
            title={
              <>
                THE WEEK NEVER <span className="txt-red">STOPS.</span>
              </>
            }
            lead="Turf wars, heists, street meets and police academies — there is always something happening in Koombiyo City. All times are Colombo time (UTC+5:30)."
            right={
              <div className="events-note">
                <CalendarDays size={22} aria-hidden="true" />
                <div>
                  <b>Four weekly fixtures</b>
                  <span>Plus random city-wide events announced on Discord.</span>
                </div>
              </div>
            }
          />
        </Reveal>

        <div className="events-layout">
          <Reveal>
            <div className="countdown-card" style={{ '--accent': next.accent } as CSSProperties}>
              <div className="countdown-card__glow" aria-hidden="true" />
              <div className="countdown-card__top">
                <span className="pixel-tag">NEXT UP</span>
                <span className="countdown-card__tz">
                  <Clock3 size={13} aria-hidden="true" /> COLOMBO TIME • UTC+5:30
                </span>
              </div>

              <div className="countdown-card__body" key={next.id}>
                <span className="countdown-card__type">{next.type}</span>
                <h3 className="countdown-card__title">{next.title}</h3>
                <p className="countdown-card__when">
                  <CalendarDays size={16} aria-hidden="true" />
                  {next.weekdayLabel} • {next.timeLabel}
                </p>
                <p className="countdown-card__desc">{next.desc}</p>
              </div>

              <div className="countdown" role="timer" aria-label={`Starts in ${days} days, ${hours} hours, ${minutes} minutes`}>
                {units.map((u, i) => (
                  <div className="countdown__unit" key={u.label}>
                    <div className="countdown__box">
                      <span className="countdown__value">{u.value}</span>
                    </div>
                    <span className="countdown__label">{u.label}</span>
                    {i < units.length - 1 && <span className="countdown__colon" aria-hidden="true">:</span>}
                  </div>
                ))}
              </div>

              <div className="countdown-card__prize">
                <Trophy size={16} aria-hidden="true" />
                <span>Prize pool</span>
                <b>{next.prize}</b>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="events-list">
              {EVENTS.map((e) => {
                const isNext = e.id === next.id;
                return (
                  <div
                    key={e.id}
                    className={`ev-row ${isNext ? 'is-next' : ''}`}
                    style={{ '--accent': e.accent } as CSSProperties}
                  >
                    <div className="ev-row__when">
                      <b>{e.weekdayLabel.slice(0, 3).toUpperCase()}</b>
                      <span>{e.timeLabel}</span>
                    </div>
                    <div className="ev-row__main">
                      <span className="ev-row__type">
                        {isNext && <i className="ev-row__live" aria-hidden="true" />}
                        {e.type}
                      </span>
                      <h4 className="ev-row__title">{e.title}</h4>
                      <p className="ev-row__desc">{e.desc}</p>
                    </div>
                    <span className="ev-row__prize">{e.prize}</span>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
