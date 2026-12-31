import { useState } from 'react';
import { ChevronDown, MessageCircleQuestion } from 'lucide-react';
import { FAQS } from '../data/content';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { PixelButton } from '../components/PixelButton';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="section faq">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="FAQ"
            title={
              <>
                QUESTIONS? <span className="txt-red">ANSWERED.</span>
              </>
            }
            lead="Everything new citizens ask before their first spawn in Colombo. Still stuck? The Discord is open around the clock."
            right={
              <div className="faq-note">
                <MessageCircleQuestion size={26} aria-hidden="true" />
                <div>
                  <b>Still curious?</b>
                  <span>Ask staff directly in the Discord — we actually reply.</span>
                </div>
              </div>
            }
          />
        </Reveal>

        <div className="faq-layout">
          <Reveal>
            <div className="faq-list">
              {FAQS.map((item, i) => {
                const isOpen = open === i;
                return (
                  <div key={item.q} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                    <h3 className="faq-item__q">
                      <button
                        type="button"
                        className="faq-item__btn"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${i}`}
                        id={`faq-btn-${i}`}
                        onClick={() => setOpen(isOpen ? null : i)}
                      >
                        <span className="faq-item__num">{String(i + 1).padStart(2, '0')}</span>
                        <span className="faq-item__text">{item.q}</span>
                        <span className="faq-item__chev" aria-hidden="true">
                          <ChevronDown size={18} />
                        </span>
                      </button>
                    </h3>
                    <div
                      className="faq-item__panel"
                      id={`faq-panel-${i}`}
                      role="region"
                      aria-labelledby={`faq-btn-${i}`}
                      hidden={!isOpen}
                    >
                      <p>{item.a}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <aside className="faq-cta">
              <div className="faq-cta__bg" aria-hidden="true" />
              <span className="pixel-tag">READY TO PLAY?</span>
              <h3 className="faq-cta__title">
                STOP READING.
                <br />
                <span className="txt-red">START DRIVING.</span>
              </h3>
              <p>
                The whitelist takes about five minutes. Bring a character idea, a bit of effort and your best Colombo
                energy.
              </p>
              <PixelButton href="#whitelist" size="lg">
                Apply for Whitelist
              </PixelButton>
              <ul className="faq-cta__list">
                <li>Free to apply — Java Edition 1.20.1</li>
                <li>Reviewed by real staff in ~48h</li>
                <li>40+ vehicles, 26 jobs, 5 crews</li>
              </ul>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
