import { useEffect, useState } from 'react';
import { asset } from '../config';
import { useBodyLock } from '../lib/hooks';

export function Preloader() {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading');
  const [pct, setPct] = useState(0);
  useBodyLock(phase !== 'done');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 250 : 1250;
    const t0 = performance.now();
    let raf = 0;
    let timer = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      setPct(Math.round(p * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase('leaving');
        timer = window.setTimeout(() => setPhase('done'), reduced ? 0 : 520);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div className={`preloader ${phase === 'leaving' ? 'is-leaving' : ''}`} aria-hidden={phase === 'leaving'}>
      <div className="preloader__grid" aria-hidden="true" />
      <div className="preloader__inner">
        <img src={asset('logo.png')} alt="" className="preloader__logo" width={96} height={96} />
        <p className="preloader__tag">KOOMBIYO CITY ROLEPLAY</p>
        <p className="preloader__title">LOADING THE CITY</p>
        <div className="preloader__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div className="preloader__fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="preloader__meta">
          <span>EST. COLOMBO • SRI LANKA</span>
          <span>{pct}%</span>
        </div>
      </div>
    </div>
  );
}
