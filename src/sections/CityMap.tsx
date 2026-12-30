import { useState, type CSSProperties } from 'react';
import { MapPin } from 'lucide-react';
import { DISTRICTS } from '../data/content';
import { PixelButton } from '../components/PixelButton';
import { PixelIcon } from '../components/PixelIcon';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

const COAST =
  'M 240 0 C 226 30 214 60 202 86 L 176 118 L 146 132 L 142 158 L 168 176 L 176 196 ' +
  'C 166 214 160 242 158 280 C 158 300 162 312 166 322 L 182 366 L 194 414 L 206 462 ' +
  'L 222 510 L 230 560 L 212 590 L 226 614 L 246 640 L 600 640 L 600 0 Z';

const BEIRA =
  'M 250 188 C 254 180 268 180 272 188 C 276 197 269 207 259 206 C 251 205 245 197 250 188 Z';

const DIYAWANNA =
  'M 404 336 C 412 314 444 306 460 318 C 478 330 474 352 458 360 C 438 370 412 362 406 350 C 404 346 403 341 404 336 Z';

const ROADS = [
  // Galle Road — the coastal artery
  'M 244 0 C 232 40 222 80 206 112 L 190 150 C 182 172 176 196 180 226 C 184 262 180 300 186 336 C 192 372 204 410 214 452 C 222 484 236 520 242 560 C 246 590 252 616 262 640',
  // Baseline Road
  'M 178 300 C 230 294 290 290 350 282 C 400 276 450 286 500 302',
  // Kotte Road
  'M 352 282 C 372 300 392 316 418 328 C 444 338 470 336 494 322',
  // Port / Negombo road
  'M 206 98 C 260 108 320 112 400 104 C 470 98 540 100 600 94',
  // Fort — Borella connector
  'M 250 170 C 286 178 320 200 344 232 C 356 246 360 262 354 280',
  // Pettah — Maradana — east
  'M 290 150 C 320 160 350 168 400 176 C 450 184 520 186 600 178',
  // Bambalapitiya — Borella — Rajagiriya
  'M 252 300 C 300 316 350 322 394 340 C 420 350 446 352 470 340',
  // Southern connector from Mount Lavinia
  'M 242 560 C 290 548 340 552 400 560 C 480 570 540 578 600 580',
  // Port link
  'M 190 150 C 172 140 166 120 176 104',
  // Inner ring
  'M 344 232 C 322 248 300 256 278 254 C 258 252 240 240 228 224',
];

const HEAT_LABELS = ['', 'Calm', 'Warm', 'Heated', 'Dangerous', 'War Zone'];

export function CityMap() {
  const [activeId, setActiveId] = useState(DISTRICTS[0].id);
  const district = DISTRICTS.find((d) => d.id === activeId) ?? DISTRICTS[0];
  const ordered = [...DISTRICTS].sort((a, b) => Number(a.id === activeId) - Number(b.id === activeId));

  const select = (id: string) => setActiveId(id);

  return (
    <section id="map" className="section map">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="THE MAP"
            title={
              <>
                KNOW EVERY <span className="txt-red">BLOCK.</span>
              </>
            }
            lead="Ten hand-built districts, one island city. Study the landmarks, learn the shortcuts and pick the turf you want to call home — Fort to Mount Lavinia, Port City to Rajagiriya."
            right={
              <div className="map-stats">
                <div>
                  <b>10</b>
                  <span>Districts</span>
                </div>
                <div>
                  <b>01</b>
                  <span>Island City</span>
                </div>
                <div>
                  <b>24/7</b>
                  <span>Open World</span>
                </div>
              </div>
            }
          />
        </Reveal>

        <div className="map-chips" role="group" aria-label="Choose a district">
          {DISTRICTS.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`map-chip ${d.id === activeId ? 'is-active' : ''}`}
              style={{ '--chip-accent': d.accent } as CSSProperties}
              aria-pressed={d.id === activeId}
              onClick={() => select(d.id)}
            >
              <span>{d.num}</span>
              {d.name}
            </button>
          ))}
        </div>

        <div className="map-layout">
          <Reveal className="map-panel-wrap">
            <div className="map-panel">
              <div className="map-panel__bar">
                <span className="map-panel__title">
                  <span className="live-dot" aria-hidden="true" />
                  COLOMBO DISTRICT — TACTICAL MAP
                </span>
                <span className="map-panel__meta">SECTOR 01 / SRI LANKA</span>
              </div>

              <div className="map-panel__canvas">
                <svg
                  className="map-svg"
                  viewBox="0 0 600 640"
                  role="group"
                  aria-label="Interactive tactical map of the Colombo District. Select a district pin or use the district buttons above."
                >
                  <defs>
                    <linearGradient id="kcWater" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#0b1d2a" />
                      <stop offset="1" stopColor="#07121c" />
                    </linearGradient>
                    <linearGradient id="kcLand" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#161d1a" />
                      <stop offset="0.55" stopColor="#101613" />
                      <stop offset="1" stopColor="#0c1110" />
                    </linearGradient>
                    <pattern id="kcGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                      <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    </pattern>
                    <pattern id="kcWaves" width="46" height="26" patternUnits="userSpaceOnUse">
                      <path d="M 2 14 q 6 -5 12 0 t 12 0" fill="none" stroke="rgba(110,175,205,0.16)" strokeWidth="1.2" />
                    </pattern>
                    <radialGradient id="kcGlow" cx="55%" cy="40%" r="62%">
                      <stop offset="0" stopColor="#ff2438" stopOpacity="0.13" />
                      <stop offset="1" stopColor="#ff2438" stopOpacity="0" />
                    </radialGradient>
                    <filter id="kcPinShadow" x="-80%" y="-80%" width="260%" height="260%">
                      <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#000000" floodOpacity="0.75" />
                    </filter>
                  </defs>

                  <rect x="0" y="0" width="600" height="640" fill="url(#kcWater)" />
                  <rect x="0" y="0" width="600" height="640" fill="url(#kcWaves)" />

                  <text x="58" y="372" transform="rotate(-90 58 372)" textAnchor="middle" className="map-ocean">
                    INDIAN OCEAN
                  </text>

                  <path d={COAST} fill="url(#kcLand)" stroke="#2b5d70" strokeWidth="1.6" />
                  <path d={COAST} fill="url(#kcGrid)" />
                  <rect x="0" y="0" width="600" height="640" fill="url(#kcGlow)" pointerEvents="none" />

                  {/* Kelani River */}
                  <path
                    d="M 600 84 C 540 70 484 98 430 84 C 380 70 330 92 284 80 C 254 72 228 76 198 90"
                    fill="none"
                    stroke="#0e2c3d"
                    strokeWidth="13"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 600 84 C 540 70 484 98 430 84 C 380 70 330 92 284 80 C 254 72 228 76 198 90"
                    fill="none"
                    stroke="#1c4a61"
                    strokeWidth="4"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                  <text x="474" y="66" className="map-water-label">
                    KELANI RIVER
                  </text>

                  {/* Lakes */}
                  <path d={BEIRA} className="map-lake" />
                  <path d={DIYAWANNA} className="map-lake" />

                  {/* Port piers */}
                  <g className="map-piers">
                    <path d="M 94 112 L 168 104" />
                    <path d="M 104 128 L 162 122" />
                    <path d="M 112 144 L 158 140" />
                    <path d="M 150 104 L 150 140" />
                  </g>

                  {/* Parks */}
                  <path d="M 160 202 L 178 200 L 174 228 L 157 230 Z" className="map-park" />
                  <rect x="312" y="236" width="40" height="24" rx="3" className="map-park" />

                  {/* Roads */}
                  <g className="map-roads">
                    {ROADS.map((d) => (
                      <path key={d} d={d} />
                    ))}
                  </g>
                  <g className="map-roads map-roads--inner">
                    {ROADS.map((d) => (
                      <path key={d} d={d} />
                    ))}
                  </g>

                  {/* Landmark labels */}
                  <g className="map-labels" aria-hidden="true">
                    <text x="261" y="223" textAnchor="middle">BEIRA LAKE</text>
                    <text x="432" y="384" textAnchor="middle">DIYAWANNA LAKE</text>
                    <text x="128" y="92" textAnchor="middle">PORT</text>
                    <text x="116" y="212" textAnchor="middle">GALLE FACE</text>
                    <text x="262" y="626" textAnchor="middle">MT LAVINIA BEACH</text>
                    <text x="318" y="231" textAnchor="middle">LOTUS TOWER</text>
                  </g>
                  {/* Lotus Tower glyph */}
                  <g className="map-lotus" aria-hidden="true" transform="translate(318 216)">
                    <path d="M0 -10 L2.4 -3 L1.2 9 L-1.2 9 L-2.4 -3 Z" />
                    <circle cx="0" cy="-1" r="4.2" />
                    <path d="M0 -17 L1 8 L-1 8 Z" />
                  </g>

                  {/* Compass */}
                  <g className="map-compass" transform="translate(62 548)" aria-hidden="true">
                    <circle r="27" fill="rgba(7,10,14,0.65)" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
                    <circle r="20" fill="none" stroke="rgba(255,255,255,0.14)" strokeDasharray="2 4" />
                    <path d="M 0 -19 L 5 4 L 0 0 L -5 4 Z" fill="#ff2438" />
                    <path d="M 0 19 L 4 4 L 0 8 L -4 4 Z" fill="rgba(243,239,230,0.5)" />
                    <text y="-34" textAnchor="middle" className="map-compass__n">
                      N
                    </text>
                  </g>

                  {/* District pins */}
                  <g className="map-pins">
                    {ordered.map((d) => {
                      const selected = d.id === activeId;
                      return (
                        <g
                          key={d.id}
                          className={`map-pin ${selected ? 'is-active' : ''}`}
                          transform={`translate(${d.x} ${d.y})`}
                          role="button"
                          tabIndex={0}
                          aria-label={`${d.num} ${d.name} — ${d.vibe}`}
                          aria-pressed={selected}
                          onClick={() => select(d.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              select(d.id);
                            }
                          }}
                          style={{ '--pin': d.accent } as CSSProperties}
                        >
                          {selected && <circle className="map-pin__pulse" r="19" fill="none" stroke={d.accent} strokeWidth="1.5" />}
                          <circle r="18" fill={d.accent} opacity={selected ? 0.18 : 0} />
                          <circle
                            className="map-pin__dot"
                            r={selected ? 12.5 : 9.5}
                            fill={selected ? d.accent : '#0b0d12'}
                            stroke={selected ? '#0b0d12' : d.accent}
                            strokeWidth="2"
                            filter="url(#kcPinShadow)"
                          />
                          <text
                            y={selected ? 3.4 : 3}
                            textAnchor="middle"
                            fontSize={selected ? 9.5 : 7.8}
                            fontFamily="'Barlow Condensed', sans-serif"
                            fontWeight="800"
                            fill={selected ? '#0b0d12' : d.accent}
                            pointerEvents="none"
                          >
                            {d.num}
                          </text>
                          <text
                            x={d.labelSide === 'left' ? -16 : 0}
                            y={d.labelSide === 'left' ? 4 : 27}
                            textAnchor={d.labelSide === 'left' ? 'end' : 'middle'}
                            fontSize="11.5"
                            fontFamily="'Barlow Condensed', sans-serif"
                            fontWeight="700"
                            letterSpacing="0.07em"
                            fill={selected ? d.accent : '#f3efe6'}
                            stroke="rgba(6,8,10,0.85)"
                            strokeWidth="2.5"
                            paintOrder="stroke"
                            pointerEvents="none"
                          >
                            {d.name.toUpperCase()}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                </svg>
                <div className="map-panel__scan" aria-hidden="true" />
                <div className="map-legend" aria-hidden="true">
                  <span>
                    <i className="map-legend__pin" /> DISTRICT
                  </span>
                  <span>
                    <i className="map-legend__route" /> MAIN ROAD
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <aside className="map-detail" aria-live="polite">
              <div className="map-detail__inner" key={district.id} style={{ '--accent': district.accent } as CSSProperties}>
                <div className="map-detail__head">
                  <span className="map-detail__num">{district.num}</span>
                  <div>
                    <p className="pixel-tag" style={{ color: district.accent }}>
                      DISTRICT FILE
                    </p>
                    <h3 className="map-detail__name">{district.name}</h3>
                    <p className="map-detail__vibe">
                      <MapPin size={14} aria-hidden="true" /> {district.vibe}
                    </p>
                  </div>
                </div>

                <p className="map-detail__tagline">“{district.tagline}”</p>
                <p className="map-detail__desc">{district.desc}</p>

                <div className="map-detail__grid">
                  <div>
                    <h4 className="map-detail__label">Landmarks</h4>
                    <ul className="map-detail__list">
                      {district.landmarks.map((l) => (
                        <li key={l}>
                          <PixelIcon name="diamond" size={12} />
                          {l}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="map-detail__label">Activities</h4>
                    <ul className="map-detail__tags">
                      {district.activities.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="map-detail__heat">
                  <div className="map-detail__heat-top">
                    <span className="map-detail__label">Heat Level</span>
                    <span className="heat-label">{HEAT_LABELS[district.danger]}</span>
                  </div>
                  <div className="heat-bars" aria-label={`Heat level ${district.danger} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={n <= district.danger ? 'is-on' : ''}
                        style={n <= district.danger ? { background: district.accent } : undefined}
                      />
                    ))}
                  </div>
                </div>

                <PixelButton href="#whitelist" className="map-detail__cta">
                  Choose Your District
                </PixelButton>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
