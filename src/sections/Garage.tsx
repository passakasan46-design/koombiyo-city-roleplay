import { useState, type CSSProperties } from 'react';
import { Users } from 'lucide-react';
import { asset } from '../config';
import { VEHICLES, type Vehicle } from '../data/content';
import { PixelButton } from '../components/PixelButton';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const CLASSES: string[] = ['All', ...Array.from(new Set(VEHICLES.map((v) => v.cls)))];

const STAT_ROWS: { key: keyof Vehicle['stats']; label: string }[] = [
  { key: 'speed', label: 'Top Speed' },
  { key: 'handling', label: 'Handling' },
  { key: 'armor', label: 'Armor' },
];

export function Garage() {
  const [cls, setCls] = useState('All');
  const [selectedId, setSelectedId] = useState(VEHICLES[0].id);

  const filtered = VEHICLES.filter((v) => cls === 'All' || v.cls === cls);
  const vehicle = filtered.find((v) => v.id === selectedId) ?? filtered[0];
  const vehicleIndex = VEHICLES.findIndex((v) => v.id === vehicle.id) + 1;

  const pickClass = (next: string) => {
    setCls(next);
    const list = VEHICLES.filter((v) => next === 'All' || v.cls === next);
    if (!list.some((v) => v.id === selectedId) && list[0]) setSelectedId(list[0].id);
  };

  return (
    <section id="garage" className="section garage">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="THE GARAGE"
            title={
              <>
                PICK YOUR <span className="txt-red">RIDE.</span>
              </>
            }
            lead="From tuk tuks to twin-turbo supercars, the iconic red bus and a searchlight-ready chopper — forty-plus vehicles roam the city. Here are eight of the favourites waiting in the garage."
            right={
              <div className="garage-count">
                <b>40+</b>
                <span>Vehicles in the city — these are the icons</span>
              </div>
            }
          />
        </Reveal>

        <div className="garage-tabs" role="group" aria-label="Filter vehicles by class">
          {CLASSES.map((c) => (
            <button
              key={c}
              type="button"
              className={`garage-tab ${cls === c ? 'is-active' : ''}`}
              aria-pressed={cls === c}
              onClick={() => pickClass(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="garage-layout">
          <Reveal className="garage-list-wrap">
            <div className="garage-list" role="list">
              {filtered.map((v) => {
                const active = v.id === vehicle.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="listitem"
                    className={`v-row ${active ? 'is-active' : ''}`}
                    style={{ '--accent': v.accent } as CSSProperties}
                    aria-pressed={active}
                    onClick={() => setSelectedId(v.id)}
                  >
                    <span className="v-row__bar" aria-hidden="true" />
                    <span className="v-row__main">
                      <span className="v-row__name">{v.name}</span>
                      <span className="v-row__cls">{v.cls}</span>
                    </span>
                    <span className="v-row__price">{v.price}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={120} className="garage-stage-wrap">
            <article className="vstage" key={vehicle.id} style={{ '--accent': vehicle.accent } as CSSProperties} aria-live="polite">
              <div className="vstage__top">
                <span className="pixel-tag">{vehicle.cls}</span>
                <span className="vstage__count">
                  VEHICLE {String(vehicleIndex).padStart(2, '0')} / {String(VEHICLES.length).padStart(2, '0')}
                </span>
              </div>

              <div className="vstage__showcase">
                <div className="vstage__glow" aria-hidden="true" />
                <div className="vstage__ring" aria-hidden="true" />
                <div className="vstage__floor" aria-hidden="true" />
                <img
                  className="vstage__img"
                  src={asset(vehicle.image)}
                  alt={`${vehicle.name} — pixel-art ${vehicle.cls} vehicle`}
                  width={800}
                  height={520}
                  draggable={false}
                />
              </div>

              <div className="vstage__info">
                <div className="vstage__headline">
                  <div>
                    <h3 className="vstage__name">{vehicle.name}</h3>
                    <p className="vstage__tagline">{vehicle.tagline}</p>
                  </div>
                  <div className="vstage__price">
                    <span>Price</span>
                    <b>{vehicle.price}</b>
                  </div>
                </div>

                <p className="vstage__desc">{vehicle.desc}</p>

                <div className="vstage__grid">
                  <div className="vstage__stats">
                    {STAT_ROWS.map((row) => (
                      <div className="vstat" key={row.key}>
                        <div className="vstat__top">
                          <span>{row.label}</span>
                          <b>{vehicle.stats[row.key]}</b>
                        </div>
                        <div className="vstat__bar">
                          <span style={{ width: `${vehicle.stats[row.key]}%`, background: vehicle.accent }} />
                        </div>
                      </div>
                    ))}
                    <div className="vstage__badges">
                      {vehicle.badges.map((b) => (
                        <span key={b}>{b}</span>
                      ))}
                    </div>
                  </div>

                  <div className="vstage__seats">
                    <Users size={20} aria-hidden="true" />
                    <b>{vehicle.seats}</b>
                    <span>{vehicle.seats === 1 ? 'Seat' : 'Seats'}</span>
                  </div>
                </div>

                <div className="vstage__foot">
                  <PixelButton href="#whitelist">Claim your garage</PixelButton>
                  <span className="vstage__hint">Buy, tune and store vehicles once you’re whitelisted</span>
                </div>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
