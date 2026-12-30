import { useState, type CSSProperties } from 'react';
import { Crosshair, ShieldCheck } from 'lucide-react';
import { WEAPONS, type Weapon } from '../data/content';
import { PixelIcon } from '../components/PixelIcon';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const RARITY_COLOR: Record<Weapon['rarity'], string> = {
  Common: '#b9b6c4',
  Uncommon: '#4ad48a',
  Rare: '#4aa8ff',
  Epic: '#ffc94a',
};

const STAT_ROWS: { key: keyof Weapon['stats']; label: string }[] = [
  { key: 'damage', label: 'Damage' },
  { key: 'fireRate', label: 'Fire Rate' },
  { key: 'range', label: 'Range' },
  { key: 'accuracy', label: 'Accuracy' },
];

export function Arsenal() {
  const [selectedId, setSelectedId] = useState(WEAPONS[0].id);
  const weapon = WEAPONS.find((w) => w.id === selectedId) ?? WEAPONS[0];
  const color = RARITY_COLOR[weapon.rarity];

  return (
    <section id="arsenal" className="section arsenal">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="THE ARSENAL"
            title={
              <>
                LOCKED &amp; <span className="txt-red">LOADED.</span>
              </>
            }
            lead="Licensed sidearms to black-market hardware — every weapon has a role, a price and a paper trail. Spin the wheel, study the stats and choose how you handle business in the city."
            right={
              <div className="arsenal-note">
                <PixelIcon name="skull" size={32} />
                <div>
                  <b>Carry smart.</b>
                  <span>Illegal hardware in public earns attention — and a wanted level.</span>
                </div>
              </div>
            }
          />
        </Reveal>

        <div className="arsenal-layout">
          <Reveal className="wheel-wrap">
            <div className="wheel" style={{ '--rarity': color } as CSSProperties}>
              <div className="wheel__ring" aria-hidden="true" />
              <div className="wheel__ticks" aria-hidden="true" />

              <div className="wheel__hub" key={weapon.id}>
                <span className="wheel__hub-rarity" style={{ color }}>
                  {weapon.rarity}
                </span>
                <PixelIcon name={weapon.icon} size={110} className="wheel__hub-icon" />
                <span className="wheel__hub-name">{weapon.name}</span>
                <span className="wheel__hub-cls">{weapon.cls}</span>
              </div>

              {WEAPONS.map((w, i) => {
                const angle = ((-90 + i * 60) * Math.PI) / 180;
                const left = 50 + 38 * Math.cos(angle);
                const top = 50 + 38 * Math.sin(angle);
                const active = w.id === weapon.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    className={`wheel__slot ${active ? 'is-active' : ''}`}
                    style={{ left: `${left}%`, top: `${top}%`, '--slot-color': RARITY_COLOR[w.rarity] } as CSSProperties}
                    aria-label={`${w.name} — ${w.cls}, ${w.rarity}`}
                    aria-pressed={active}
                    onClick={() => setSelectedId(w.id)}
                  >
                    <span className="wheel__slot-num">{String(i + 1).padStart(2, '0')}</span>
                    <PixelIcon name={w.icon} size={48} />
                  </button>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <article className="wdetail" key={weapon.id} style={{ '--rarity': color } as CSSProperties} aria-live="polite">
              <div className="wdetail__top">
                <span className="wdetail__rarity">{weapon.rarity}</span>
                <span className={`wdetail__source ${weapon.source === 'Licensed' ? 'is-legal' : 'is-black'}`}>
                  {weapon.source === 'Licensed' ? <ShieldCheck size={14} aria-hidden="true" /> : <Crosshair size={14} aria-hidden="true" />}
                  {weapon.source}
                </span>
              </div>

              <h3 className="wdetail__name">{weapon.name}</h3>
              <p className="wdetail__cls">{weapon.cls}</p>

              <p className="wdetail__desc">{weapon.desc}</p>
              <p className="wdetail__lore">{weapon.lore}</p>

              <div className="wdetail__stats">
                {STAT_ROWS.map((row) => (
                  <div className="wstat" key={row.key}>
                    <div className="wstat__top">
                      <span>{row.label}</span>
                      <b>{weapon.stats[row.key]}</b>
                    </div>
                    <div className="wstat__bar">
                      <span style={{ width: `${weapon.stats[row.key]}%`, background: color }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="wdetail__foot">
                <span className="wdetail__foot-tag">WEAPON {String(WEAPONS.findIndex((w) => w.id === weapon.id) + 1).padStart(2, '0')} / {String(WEAPONS.length).padStart(2, '0')}</span>
                <p>
                  {weapon.source === 'Licensed'
                    ? 'Available with a clean record through licensed dealers in the city.'
                    : 'Sold quietly through the black market. No receipts, no refunds, no questions.'}
                </p>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
