import { PixelIcon, type PixelIconName } from '../components/PixelIcon';

const ROW_ONE = [
  'LIVE THE COLOMBO LIFE',
  'CARS',
  'GUNS',
  'HELICOPTERS',
  'GANGS',
  'JOBS',
  'HEISTS',
  'GTA V-INSPIRED ROLEPLAY',
  'COLOMBO DISTRICT',
];

const ROW_TWO: { icon: PixelIconName; label: string }[] = [
  { icon: 'emerald', label: 'CUSTOM COLOMBO MAP' },
  { icon: 'diamond', label: 'JAVA + BEDROCK' },
  { icon: 'chest', label: 'JOBS & HEISTS' },
  { icon: 'skull', label: 'GANGS & TURF' },
  { icon: 'crown', label: 'WHITELISTED COMMUNITY' },
  { icon: 'star', label: 'SEASON 01 LIVE' },
  { icon: 'heart', label: 'SERIOUS ROLEPLAY' },
  { icon: 'sword', label: 'OWN THE STREETS' },
];

export function Marquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__row marquee__row--red">
        <div className="marquee__track">
          {[0, 1].map((dup) => (
            <div className="marquee__group" key={dup}>
              {ROW_ONE.map((item) => (
                <span className="marquee__item" key={item}>
                  {item}
                  <span className="marquee__star">★</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="marquee__row marquee__row--dark">
        <div className="marquee__track marquee__track--reverse">
          {[0, 1].map((dup) => (
            <div className="marquee__group" key={dup}>
              {ROW_TWO.map((item) => (
                <span className="marquee__item" key={item.label}>
                  <PixelIcon name={item.icon} size={26} className="marquee__icon" />
                  {item.label}
                  <span className="marquee__star">★</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
