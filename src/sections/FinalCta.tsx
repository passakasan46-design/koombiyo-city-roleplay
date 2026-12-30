import { asset, SERVER } from '../config';
import { PixelButton } from '../components/PixelButton';
import { PixelIcon } from '../components/PixelIcon';
import { CopyIP } from '../components/CopyIP';
import { Reveal } from '../components/Reveal';

export function FinalCta() {
  return (
    <section id="join" className="finalcta">
      <div className="finalcta__bg" aria-hidden="true">
        <img src={asset('assets/videos/street.jpg')} alt="" loading="lazy" />
      </div>
      <div className="finalcta__grid" aria-hidden="true" />
      <div className="container finalcta__inner">
        <Reveal>
          <span className="pixel-tag">WHITELIST OPEN • SEASON 01</span>
          <h2 className="finalcta__title">
            THE CITY IS <span className="txt-red">WAITING.</span>
          </h2>
          <p className="finalcta__lead">
            Neon on wet asphalt, a full tank and nobody telling you where to go. Write your character, pick your
            hustle and claim your block of Colombo before someone else does.
          </p>
          <div className="finalcta__actions">
            <PixelButton href="#whitelist" size="lg">
              Apply for Whitelist
            </PixelButton>
            <PixelButton href={SERVER.discord} variant="dark" size="lg" target="_blank" rel="noreferrer">
              Join the Discord
            </PixelButton>
          </div>
          <div className="finalcta__ip">
            <CopyIP />
          </div>
          <ul className="finalcta__chips">
            <li>
              <PixelIcon name="emerald" size={18} /> Custom Colombo Map
            </li>
            <li>
              <PixelIcon name="diamond" size={18} /> Java + Bedrock
            </li>
            <li>
              <PixelIcon name="chest" size={18} /> Jobs &amp; Heists
            </li>
            <li>
              <PixelIcon name="skull" size={18} /> 5 Gangs &amp; Turf Wars
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
