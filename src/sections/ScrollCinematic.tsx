import { useEffect, useRef, useState } from 'react';
import { asset } from '../config';
import { CLIPS } from '../data/content';

export function ScrollCinematic() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const count = CLIPS.length;
    let raf = 0;
    let lastIdx = -1;
    let inView = true;

    const compute = () => {
      const rect = section.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      const scaled = Math.min(0.999999, progress) * count;
      const idx = Math.min(count - 1, Math.floor(scaled));
      const local = scaled - idx;

      if (idx !== lastIdx) {
        lastIdx = idx;
        activeRef.current = idx;
        setActive(idx);
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;

      const video = videoRefs.current[idx];
      if (video && video.readyState >= 1) {
        const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 6;
        const target = reduced ? Math.min(1.4, dur * 0.25) : local * Math.max(0, dur - 0.06);
        if (Math.abs(video.currentTime - target) > (reduced ? 0.6 : 0.014)) {
          try {
            video.currentTime = target;
          } catch {
            // seeking can fail before metadata is ready — next frame retries
          }
        }
      }
    };

    if (reduced) {
      const onScroll = () => {
        if (!raf) {
          raf = requestAnimationFrame(() => {
            raf = 0;
            compute();
          });
        }
      };
      compute();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      return () => {
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) inView = entry.isIntersecting;
      },
      { rootMargin: '200px 0px' },
    );
    io.observe(section);

    const loop = () => {
      if (inView) compute();
      raf = requestAnimationFrame(loop);
    };
    compute();
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [reduced]);

  const clip = CLIPS[active];

  return (
    <section id="city" className="cine" ref={sectionRef} aria-label="Scroll-driven tour of Koombiyo City">
      <div className="cine__sticky">
        <div className="cine__media" aria-hidden="true">
          {CLIPS.map((c, i) => (
            <div key={c.id} className={`cine__layer ${i === active ? 'is-active' : ''}`}>
              <video
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                className="cine__video"
                src={asset(c.video)}
                poster={asset(c.poster)}
                muted
                playsInline
                preload="auto"
                tabIndex={-1}
              />
            </div>
          ))}
          <div className="cine__shade" />
          <div className="cine__grain" />
        </div>

        <div className="cine__ui container">
          <div className="cine__top">
            <span className="pixel-tag">THE CITY REEL</span>
            <span className="cine__hint">
              <span className="cine__hint-dot" aria-hidden="true" />
              SCROLL TO PLAY THE CITY
            </span>
          </div>

          <div className="cine__bottom">
            <div className="cine__chapters" aria-hidden="true">
              {CLIPS.map((c, i) => (
                <span
                  key={c.id}
                  className={`cine__chapter ${i === active ? 'is-active' : ''} ${i < active ? 'is-done' : ''}`}
                >
                  <i className="cine__chapter-num">{c.index}</i>
                  <span className="cine__chapter-name">{c.tag}</span>
                </span>
              ))}
            </div>

            <div className="cine__copy" key={clip.id}>
              <div className="cine__index" aria-hidden="true">
                {clip.index}
              </div>
              <div className="cine__text">
                <p className="cine__tag">
                  <span className="cine__tag-line" aria-hidden="true" />
                  {clip.index} // {clip.tag}
                </p>
                <h2 className="cine__title">
                  {clip.title} <span>{clip.titleAccent}</span>
                </h2>
                <p className="cine__desc">{clip.desc}</p>
                <ul className="cine__chips">
                  {clip.chips.map((chip) => (
                    <li key={chip}>{chip}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="cine__progress" aria-hidden="true">
          <div ref={barRef} className="cine__progress-fill" />
        </div>

        <div className="cine__dots" aria-hidden="true">
          {CLIPS.map((c, i) => (
            <span key={c.id} className={i === active ? 'is-active' : ''} />
          ))}
        </div>
      </div>
    </section>
  );
}
