export type StoreCategory = 'Ranks' | 'Currency' | 'Vehicles' | 'Cosmetics' | 'Gangs';

export type StoreIconName = 'Crown' | 'Gem' | 'Coins' | 'Banknote' | 'Wallet' | 'Car' | 'Plane' | 'Wrench' | 'BadgeCheck' | 'Palette' | 'Sparkles' | 'Flag' | 'Users';

export interface StoreItem {
  id: string;
  name: string;
  category: StoreCategory;
  price: number; // LKR
  tagline: string;
  desc: string;
  features: string[];
  icon: StoreIconName;
  popular?: boolean;
  tag?: string;
}

export const STORE_CATEGORIES: StoreCategory[] = ['Ranks', 'Currency', 'Vehicles', 'Cosmetics', 'Gangs'];

export const STORE_ITEMS: StoreItem[] = [
  // Ranks
  {
    id: 'vip-bronze',
    name: 'VIP Bronze',
    category: 'Ranks',
    price: 500,
    tagline: 'Start standing out in the city.',
    desc: 'A 30-day starter rank with a chat tag, extra character slots and a little extra cash on every job.',
    features: ['Bronze [VIP] chat tag', '2 extra character slots', 'Priority queue when the server is full', '+10% job payout'],
    icon: 'Crown',
    tag: '30 DAYS',
  },
  {
    id: 'vip-silver',
    name: 'VIP Silver',
    category: 'Ranks',
    price: 1200,
    tagline: 'The sweet spot for regulars.',
    desc: 'Everything in Bronze plus a silver tag, a custom vehicle skin and a bigger payout boost.',
    features: ['Everything in VIP Bronze', 'Silver [VIP] chat tag', '1 custom vehicle skin', '+25% job payout', 'VIP lounge access'],
    icon: 'Crown',
    popular: true,
    tag: '30 DAYS',
  },
  {
    id: 'vip-gold',
    name: 'VIP Gold',
    category: 'Ranks',
    price: 2500,
    tagline: 'Walk in like you own the street.',
    desc: '60 days of gold status with an exclusive vehicle, a custom license plate and priority whitelist review.',
    features: ['Everything in VIP Silver', 'Gold [VIP] chat tag', 'Custom license plate', '1 exclusive gold vehicle', '+40% job payout', 'Priority whitelist review'],
    icon: 'Crown',
    tag: '60 DAYS',
  },
  {
    id: 'vip-diamond',
    name: 'VIP Diamond',
    category: 'Ranks',
    price: 5000,
    tagline: 'The top of the food chain.',
    desc: 'Lifetime diamond status across every season — the rarest perks, the biggest boost and the best rides.',
    features: ['Everything in VIP Gold', 'Diamond [VIP] chat tag', 'Exclusive Diamond supercar', 'Custom gang tag slot', '+60% job payout', 'Lifetime perks across seasons'],
    icon: 'Gem',
    popular: true,
    tag: 'LIFETIME',
  },

  // Currency
  {
    id: 'cash-250k',
    name: 'KC$ 250,000',
    category: 'Currency',
    price: 300,
    tagline: 'Pocket money for the hustle.',
    desc: 'A quick top-up of in-game cash delivered straight to your character.',
    features: ['KC$ 250,000 in-game cash', 'Delivered to your IGN', 'Use it on cars, rent or gear'],
    icon: 'Coins',
  },
  {
    id: 'cash-750k',
    name: 'KC$ 750,000',
    category: 'Currency',
    price: 800,
    tagline: 'Serious spending money.',
    desc: 'Enough to upgrade a ride, rent a shop and still have change for kottu.',
    features: ['KC$ 750,000 in-game cash', 'Delivered to your IGN', 'Best value for new citizens'],
    icon: 'Banknote',
    popular: true,
  },
  {
    id: 'cash-2m',
    name: 'KC$ 2,000,000',
    category: 'Currency',
    price: 1900,
    tagline: 'Big money moves.',
    desc: 'For the players chasing supercars, businesses and gang goals from day one.',
    features: ['KC$ 2,000,000 in-game cash', 'Delivered to your IGN', 'Save more per KC$'],
    icon: 'Wallet',
  },

  // Vehicles
  {
    id: 'super-bundle',
    name: 'Super Car Bundle',
    category: 'Vehicles',
    price: 1500,
    tagline: 'Three garage slots, three monsters.',
    desc: 'Three exclusive supercars added to your garage — tuned and ready for Galle Road.',
    features: ['3 exclusive supercars', 'Pre-tuned handling + paint jobs', 'Delivered to your garage', 'Police still have to catch you'],
    icon: 'Car',
    tag: 'BUNDLE',
  },
  {
    id: 'chopper-charter',
    name: 'Chopper Charter',
    category: 'Vehicles',
    price: 2000,
    tagline: 'See Colombo from the sky.',
    desc: 'A private helicopter with your own call sign and a reserved city helipad.',
    features: ['Private helicopter', 'Personal call sign', 'Reserved helipad access', 'Use it for photo runs or getaways'],
    icon: 'Plane',
  },
  {
    id: 'tuner-pack',
    name: 'Tuner Pack',
    category: 'Vehicles',
    price: 900,
    tagline: 'Body kit, neon and noise.',
    desc: 'Make your ride unmistakable with a full cosmetic tuning pack.',
    features: ['Body kit + spoiler options', 'Underglow neon colours', 'Custom exhaust note', 'Tinted windows'],
    icon: 'Wrench',
  },

  // Cosmetics
  {
    id: 'custom-plate',
    name: 'Custom Plate',
    category: 'Cosmetics',
    price: 400,
    tagline: 'Your name on the road.',
    desc: 'A personalised license plate for your favourite vehicle (up to 8 characters).',
    features: ['Up to 8 characters', 'Works on one vehicle', 'Moderated by staff'],
    icon: 'BadgeCheck',
  },
  {
    id: 'tag-colour',
    name: 'Chat Tag Colour',
    category: 'Cosmetics',
    price: 350,
    tagline: 'Say it in your colour.',
    desc: 'Pick a custom colour for your name tag in the city chat.',
    features: ['Any colour from the palette', 'Applies to your account', 'Permanent'],
    icon: 'Palette',
  },
  {
    id: 'emote-pack',
    name: 'Emote Pack',
    category: 'Cosmetics',
    price: 500,
    tagline: 'Say it without words.',
    desc: 'A pack of custom emotes and walk styles to give your character more life.',
    features: ['8 custom /e emotes', '3 walk styles', 'Dance emotes for race meets'],
    icon: 'Sparkles',
  },

  // Gangs
  {
    id: 'gang-registration',
    name: 'Gang Registration',
    category: 'Gangs',
    price: 3500,
    tagline: 'Put your crew on the map.',
    desc: 'Official gang status for your crew — a tag, a home turf claim and your own HQ.',
    features: ['Official gang tag + emblem', '1 district turf claim', 'Gang HQ property', 'Up to 15 member slots'],
    icon: 'Flag',
    popular: true,
    tag: 'CREW PACK',
  },
  {
    id: 'gang-expansion',
    name: 'Gang Expansion',
    category: 'Gangs',
    price: 2000,
    tagline: 'More turf. More soldiers.',
    desc: 'Expand an existing gang with extra members, a second turf and a gang vehicle skin.',
    features: ['+5 member slots', 'Second turf claim', 'Gang vehicle skin', 'Requires an official gang'],
    icon: 'Users',
  },
];

export function formatLKR(n: number) {
  return `Rs. ${n.toLocaleString('en-US')}`;
}
