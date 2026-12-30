export type ClipId = 'skyline' | 'street' | 'heli' | 'hustle';

export interface ClipChapter {
  id: ClipId;
  index: string;
  tag: string;
  title: string;
  titleAccent: string;
  desc: string;
  chips: string[];
  video: string;
  poster: string;
  stillAlt: string;
}

export const CLIPS: ClipChapter[] = [
  {
    id: 'skyline',
    index: '01',
    tag: 'THE MAP',
    title: 'COLOMBO',
    titleAccent: 'NEVER SLEEPS',
    desc: 'From Galle Face sunsets to Pettah neon, explore a hand-built Colombo District — Lotus Tower, the harbor, Beira Lake, Port City and every street in between. Ten districts. One island city. Zero dull moments.',
    chips: ['10 DISTRICTS', 'LOTUS TOWER', 'GALLE FACE', 'PORT CITY'],
    video: 'assets/videos/city.mp4',
    poster: 'assets/videos/city.jpg',
    stillAlt: 'Pixel-art Colombo skyline at dusk with Lotus Tower and a red bus on the coastal road',
  },
  {
    id: 'street',
    index: '02',
    tag: 'THE STREETS',
    title: 'OWN THE',
    titleAccent: 'STREETS',
    desc: 'Tuned imports, roaring red buses and midnight drift runs along Galle Road. Chase the perfect line, outrun the heat and build a name that every block knows.',
    chips: ['DRIFT RUNS', 'CAR MEETS', 'CITY BUSES', 'WANTED LEVELS'],
    video: 'assets/videos/street.mp4',
    poster: 'assets/videos/street.jpg',
    stillAlt: 'Pixel-art red sports car drifting on a wet neon street with a police cruiser behind',
  },
  {
    id: 'heli',
    index: '03',
    tag: 'THE SKY',
    title: 'HEAT FROM',
    titleAccent: 'ABOVE',
    desc: 'When the streets get loud, the sky turns red. Helicopters, rooftop extractions and sweeping searchlights — the city looks different from 300 blocks up.',
    chips: ['HELICOPTERS', 'ROOFTOP EXTRACTION', 'SEARCHLIGHTS', 'TURF WAR'],
    video: 'assets/videos/heli.mp4',
    poster: 'assets/videos/heli.jpg',
    stillAlt: 'Pixel-art helicopter with a searchlight hovering over a rain-soaked rooftop helipad with two figures and a red flare',
  },
  {
    id: 'hustle',
    index: '04',
    tag: 'THE HUSTLE',
    title: 'HUSTLE. GRIND.',
    titleAccent: 'REPEAT.',
    desc: 'Taxi runs, briefcase drops and deals in broad daylight. Every block has a price, every choice has a consequence — and the meter is always running.',
    chips: ['10 CAREERS', 'BLACK MARKET', 'HEISTS', 'DIRTY MONEY'],
    video: 'assets/videos/hustle.mp4',
    poster: 'assets/videos/hustle.jpg',
    stillAlt: 'Pixel-art golden-hour Colombo street with two figures exchanging a gold briefcase beside a red taxi',
  },
];

export interface Stat {
  value: number;
  suffix: string;
  pad: number;
  label: string;
}

export const STATS: Stat[] = [
  { value: 40, suffix: '+', pad: 0, label: 'Vehicles & Rides' },
  { value: 10, suffix: '', pad: 2, label: 'Jobs & Hustles' },
  { value: 5, suffix: '', pad: 2, label: 'Gangs & Crews' },
  { value: 10, suffix: '', pad: 2, label: 'Map Districts' },
];

export interface SystemCard {
  id: string;
  tag: string;
  title: string;
  desc: string;
  icon: 'Sparkles' | 'Map' | 'Car' | 'Crosshair' | 'Crown' | 'Briefcase' | 'Plane' | 'Vault';
  size: 'large' | 'small' | 'wide';
  chips?: string[];
  bg?: string;
}

export const SYSTEMS: SystemCard[] = [
  {
    id: 'core',
    tag: 'THE CORE',
    title: 'GTA V-INSPIRED ROLEPLAY',
    desc: 'Heists, wanted levels, turf wars, properties and a living economy — rebuilt block by block inside Minecraft. Create a character, pick a hustle and live a second life in a city that reacts to everything you do.',
    icon: 'Sparkles',
    size: 'large',
    chips: ['HEISTS', 'WANTED SYSTEM', 'PROPERTIES', 'ECONOMY', 'SERIOUS RP'],
    bg: 'assets/videos/city.jpg',
  },
  {
    id: 'map',
    tag: 'HAND-BUILT',
    title: 'COLOMBO, BLOCK BY BLOCK',
    desc: 'Fort to Mount Lavinia, Beira Lake to Port City — a custom Sri Lankan map with real landmarks and shortcuts to learn.',
    icon: 'Map',
    size: 'small',
  },
  {
    id: 'garage',
    tag: '40+ VEHICLES',
    title: 'DRIVE ANYTHING',
    desc: 'Tuned imports, muscle, bikes, tuk tuks, the iconic red bus and choppers with room for your whole crew.',
    icon: 'Car',
    size: 'small',
  },
  {
    id: 'arsenal',
    tag: 'LOCKED & LOADED',
    title: 'EVERY TOOL HAS A PRICE',
    desc: 'Licensed sidearms to black-market rifles. Every weapon has a role, a price and a paper trail.',
    icon: 'Crosshair',
    size: 'small',
  },
  {
    id: 'gangs',
    tag: 'FIVE CREWS',
    title: 'GANG & TURF WARFARE',
    desc: 'Claim districts, run rackets, defend your block and write your crew into city history.',
    icon: 'Crown',
    size: 'small',
  },
  {
    id: 'jobs',
    tag: 'LEGAL & ILLEGAL',
    title: 'JOBS, HUSTLES & HEISTS',
    desc: 'From the taxi meter to the black market — ten careers with real payouts and real risk.',
    icon: 'Briefcase',
    size: 'wide',
    chips: ['TAXI DRIVER', 'RED BUS DRIVER', 'MECHANIC', 'POLICE OFFICER', 'GUN RUNNER', 'HOUSE BURGLAR', 'STREET HUSTLER'],
  },
  {
    id: 'whitelist',
    tag: 'COMMUNITY FIRST',
    title: 'WHITELISTED. NOT WILD WEST.',
    desc: 'Every citizen is reviewed by staff. No RDM, no metagaming, no cheaters — just serious roleplay, Sri Lankan style.',
    icon: 'Vault',
    size: 'wide',
    chips: ['4-STEP APPLICATION', 'HUMAN REVIEW', 'ACTIVE STAFF', 'FAIR RULES'],
  },
];

export interface District {
  id: string;
  num: string;
  name: string;
  x: number;
  y: number;
  tagline: string;
  vibe: string;
  desc: string;
  landmarks: string[];
  activities: string[];
  danger: number; // 1..5
  accent: string;
  labelSide?: 'left' | 'right';
}

export const DISTRICTS: District[] = [
  {
    id: 'fort',
    num: '01',
    name: 'Fort',
    x: 246,
    y: 172,
    tagline: 'Old money. New problems.',
    vibe: 'Corporate & Political',
    desc: 'The historic heart of the city — colonial clock towers, banks, brokers and back-room deals. Diamonds change hands in daylight while the real business happens behind tinted glass.',
    landmarks: ['Colombo Fort Clock Tower', 'Bank of Ceylon Tower', 'President’s House'],
    activities: ['Stock-market hustle', 'Business meets', 'Political RP', 'High-stakes heists'],
    danger: 3,
    accent: '#f2c15a',
    labelSide: 'right',
  },
  {
    id: 'pettah',
    num: '02',
    name: 'Pettah',
    x: 294,
    y: 146,
    tagline: 'If it exists, it’s for sale.',
    vibe: 'Chaotic Marketplace',
    desc: 'A maze of markets, warehouses and neon signs where anything can be found for the right price. This is the black market’s beating heart — and the Kings run the register.',
    landmarks: ['Pettah Market', 'Red Mosque', 'Kotahena Warehouses'],
    activities: ['Black-market deals', 'Fencing stolen goods', 'Street cons', 'Crowd chases'],
    danger: 4,
    accent: '#ff3347',
    labelSide: 'right',
  },
  {
    id: 'portcity',
    num: '03',
    name: 'Port City',
    x: 168,
    y: 128,
    tagline: 'Where the containers come in.',
    vibe: 'Industrial & Smuggling',
    desc: 'Cranes, stacked containers and brand-new towers rising from the sea. Customs can’t watch every crate — which makes the docks the most profitable address in the city.',
    landmarks: ['Colombo Port', 'Container Terminal', 'Breakwater Pier'],
    activities: ['Cargo heists', 'Smuggling runs', 'Dock work', 'Night-time extract'],
    danger: 4,
    accent: '#d9d4cc',
    labelSide: 'left',
  },
  {
    id: 'kollupitiya',
    num: '04',
    name: 'Kollupitiya',
    x: 230,
    y: 236,
    tagline: 'Sunsets, skylines and fast cars.',
    vibe: 'Coastal Nightlife',
    desc: 'Galle Face sunsets, hotel rooftops and the famous coastal promenade. By night the strip rumbles with tuned exhausts, street races and the Cinnamon Crew’s meet-ups.',
    landmarks: ['Galle Face Green', 'Galle Face Hotel', 'Coastal Promenade'],
    activities: ['Car meets', 'Street races', 'Rooftop parties', 'Tourist escort jobs'],
    danger: 2,
    accent: '#ff8b5e',
    labelSide: 'right',
  },
  {
    id: 'bambalapitiya',
    num: '05',
    name: 'Bambalapitiya',
    x: 246,
    y: 300,
    tagline: 'Luxury behind white walls.',
    vibe: 'Luxury Residential',
    desc: 'Boutiques, cafés and quiet leafy lanes lined with luxury villas. Quiet, yes — but every mansion hides safes, alarms and the kind of loot that makes burglars dream.',
    landmarks: ['Bambalapitiya Junction', 'Luxury Villa Row', 'Station Road'],
    activities: ['House burglaries', 'Luxury car shopping', 'Café RP', 'Tail jobs'],
    danger: 2,
    accent: '#ff8b5e',
    labelSide: 'right',
  },
  {
    id: 'wellawatte',
    num: '06',
    name: 'Wellawatte',
    x: 252,
    y: 380,
    tagline: 'Family streets, side hustles.',
    vibe: 'Dense Commercial',
    desc: 'A busy, tight-knit district full of shops, food stalls and ten-minute shortcuts. If you need a delivery made fast — or something moved without questions — this is the place.',
    landmarks: ['Wellawatte Market', 'Marine Drive', 'Temple Road'],
    activities: ['Delivery jobs', 'Fence goods', 'Street food RP', 'Bike runs'],
    danger: 2,
    accent: '#ff8b5e',
    labelSide: 'right',
  },
  {
    id: 'dehiwala',
    num: '07',
    name: 'Dehiwala',
    x: 256,
    y: 460,
    tagline: 'The south runs red.',
    vibe: 'Gang Territory',
    desc: 'Home turf of the Dehiwala Wolves — garages, gyms and narrow lanes where a wrong turn gets noticed fast. The bus route south ends here, and so do some arguments.',
    landmarks: ['Dehiwala Junction', 'Old Garage Row', 'Zoo Gates'],
    activities: ['Turf wars', 'Bike meets', 'Garage tuning', 'Gym RP'],
    danger: 4,
    accent: '#e02233',
    labelSide: 'right',
  },
  {
    id: 'mountlavinia',
    num: '08',
    name: 'Mount Lavinia',
    x: 252,
    y: 548,
    tagline: 'Where the city meets the sea.',
    vibe: 'Beach & Chill',
    desc: 'Golden sand, the legendary Mount Lavinia Hotel and a long beach road built for sprint finishes. The southern coast is where racers come to settle scores.',
    landmarks: ['Mount Lavinia Beach', 'Mount Lavinia Hotel', 'Beach Road'],
    activities: ['Beach RP', 'Sunset drag races', 'Smuggler pick-ups', 'Hotel parties'],
    danger: 3,
    accent: '#e02233',
    labelSide: 'right',
  },
  {
    id: 'borella',
    num: '09',
    name: 'Borella',
    x: 348,
    y: 250,
    tagline: 'The middle of everything.',
    vibe: 'Residential Hub',
    desc: 'Roundabouts, schools, hospitals and the giant green lung of Viharamahadevi Park. Everyone passes through Borella eventually — which makes it perfect for drop-offs and lookouts.',
    landmarks: ['Borella Roundabout', 'Viharamahadevi Park', 'National Hospital'],
    activities: ['EMS & PD calls', 'Park meets', 'Drop-offs', 'Lookout RP'],
    danger: 2,
    accent: '#f2c15a',
    labelSide: 'right',
  },
  {
    id: 'rajagiriya',
    num: '10',
    name: 'Rajagiriya',
    x: 498,
    y: 320,
    tagline: 'Smoke on the water.',
    vibe: 'Lakeside & Upmarket',
    desc: 'Wide roads circling Diyawanna Lake, embassies and gated estates. The bridge approaches are a favourite for high-speed getaways and quiet lakeside meetings.',
    landmarks: ['Diyawanna Lake', 'Battaramulla Bridge', 'Embassy Lane'],
    activities: ['Lakeside meetings', 'Getaway routes', 'High-end burglaries', 'Boat RP'],
    danger: 2,
    accent: '#4aa8ff',
    labelSide: 'right',
  },
];

export type JobCategory = 'Legal' | 'Emergency' | 'Illegal';

export interface Job {
  id: string;
  title: string;
  category: JobCategory;
  level: string;
  pay: string;
  risk: number; // 1..5
  tagline: string;
  desc: string;
  duties: string[];
  perk: string;
  icon: 'Car' | 'Bus' | 'Package' | 'Wrench' | 'Fish' | 'HeartPulse' | 'Shield' | 'Crosshair' | 'KeyRound' | 'BadgeDollarSign';
}

export const JOBS: Job[] = [
  {
    id: 'taxi',
    title: 'Taxi Driver',
    category: 'Legal',
    level: 'Starter',
    pay: 'KC$ 2,500 – 6,000 / shift',
    risk: 1,
    tagline: 'Own the night shift.',
    desc: 'Every citizen needs a ride. Run the meter, learn every shortcut from Fort to Dehiwala and become the driver the whole city calls by name.',
    duties: ['Pick up citizens and run the meter', 'Learn the fastest route across all 10 districts', 'Dodge traffic without wrecking your fare'],
    perk: 'Keep 100% of tips + company car discount',
    icon: 'Car',
  },
  {
    id: 'bus',
    title: 'Red Bus Driver',
    category: 'Legal',
    level: 'Starter',
    pay: 'KC$ 3,000 – 7,000 / shift',
    risk: 1,
    tagline: 'The 138 is always late. Be the legend who isn’t.',
    desc: 'The red bus is a Colombo icon. Pack it with citizens, bounce through Pettah traffic and keep the southbound route rolling.',
    duties: ['Drive the Fort – Dehiwala route', 'Load passengers and collect fares', 'Survive Pettah rush hour'],
    perk: 'Free bus pass for your crew',
    icon: 'Bus',
  },
  {
    id: 'delivery',
    title: 'Delivery Rider',
    category: 'Legal',
    level: 'Starter',
    pay: 'KC$ 2,000 – 5,500 / shift',
    risk: 1,
    tagline: 'Boxes don’t deliver themselves.',
    desc: 'From hot food to mysterious parcels, the delivery rider keeps the city moving. Speed matters — but so does getting there with the cargo intact.',
    duties: ['Pick up parcels around Pettah and Fort', 'Beat the clock across the city', 'Handle fragile cargo with care'],
    perk: 'Company scooter upgrade discount',
    icon: 'Package',
  },
  {
    id: 'mechanic',
    title: 'Mechanic',
    category: 'Legal',
    level: 'Skilled',
    pay: 'KC$ 4,000 – 9,000 / shift',
    risk: 1,
    tagline: 'Every street racer needs a guy.',
    desc: 'Cars get wrecked. You get paid. Open a garage or work the midnight pit stops repairing and tuning the city’s fastest rides.',
    duties: ['Repair and tune player vehicles', 'Install performance parts', 'Run midnight pit stops at street races'],
    perk: '20% off your own upgrades',
    icon: 'Wrench',
  },
  {
    id: 'fisherman',
    title: 'Fisherman',
    category: 'Legal',
    level: 'Chill',
    pay: 'KC$ 1,500 – 5,000 / catch',
    risk: 1,
    tagline: 'Early mornings. Big catches. Quiet money.',
    desc: 'Head out to the harbor at dawn, sell your catch at Pettah market and keep your eyes open for whatever the tide drags in.',
    duties: ['Head out to the harbor at dawn', 'Sell your catch at the market', 'Report — or ignore — what you find in the nets'],
    perk: 'Rare catch bonuses + harbor boat access',
    icon: 'Fish',
  },
  {
    id: 'ems',
    title: 'Paramedic',
    category: 'Emergency',
    level: 'Whitelisted',
    pay: 'KC$ 4,000 – 8,000 / shift',
    risk: 2,
    tagline: 'Lights on. Keep them breathing.',
    desc: 'When the city goes loud, you’re the calm voice on the radio. Respond to 911 calls, stabilize patients and work alongside City PD.',
    duties: ['Respond to 911 calls across the district', 'Stabilize and transport patients', 'Coordinate with City PD at crime scenes'],
    perk: 'Emergency vehicle access + hospital fast lane',
    icon: 'HeartPulse',
  },
  {
    id: 'police',
    title: 'Police Officer',
    category: 'Emergency',
    level: 'Interview',
    pay: 'KC$ 5,000 – 10,000 / shift',
    risk: 4,
    tagline: 'The city needs badges it can trust.',
    desc: 'Patrol the streets, investigate crews and answer the calls nobody else wants. The badge is heavy — and the city is watching.',
    duties: ['Patrol districts and respond to heists', 'Investigate gangs and collect evidence', 'Run checkpoints and high-speed pursuits'],
    perk: 'City Patrol Cruiser, radio and service pistol',
    icon: 'Shield',
  },
  {
    id: 'gunrunner',
    title: 'Gun Runner',
    category: 'Illegal',
    level: 'High Risk',
    pay: 'KC$ 8,000 – 20,000 / deal',
    risk: 5,
    tagline: 'No receipts. No refunds.',
    desc: 'Move crates of black-market hardware between crews. One clean run pays more than a legal week — one mistake ends in handcuffs.',
    duties: ['Move crates of black-market hardware', 'Dodge police checkpoints', 'Supply gangs without getting caught'],
    perk: 'Access to rare weapon skins',
    icon: 'Crosshair',
  },
  {
    id: 'burglar',
    title: 'House Burglar',
    category: 'Illegal',
    level: 'High Risk',
    pay: 'KC$ 6,000 – 15,000 / score',
    risk: 4,
    tagline: 'In through the window. Out before the cops.',
    desc: 'Scout luxury homes in Cinnamon Gardens and Bambalapitiya, crack the locks, beat the alarm and fence it all in Pettah.',
    duties: ['Scout luxury villas and estates', 'Crack locks and disable alarms', 'Fence stolen goods in Pettah'],
    perk: 'Lockpick kit + insider house tips',
    icon: 'KeyRound',
  },
  {
    id: 'hustler',
    title: 'Street Hustler',
    category: 'Illegal',
    level: 'Freelance',
    pay: 'KC$ 3,000 – 14,000 / day',
    risk: 3,
    tagline: 'Sell the dream. Keep the change.',
    desc: 'Briefcases, shady deals and street cons. Know who’s buying, who’s watching and exactly when to walk away.',
    duties: ['Run street cons and shady deals', 'Broker briefcase drops between crews', 'Know when to walk away'],
    perk: 'Street rumour network',
    icon: 'BadgeDollarSign',
  },
];

export interface Vehicle {
  id: string;
  name: string;
  cls: string;
  price: string;
  tagline: string;
  desc: string;
  stats: { speed: number; handling: number; armor: number };
  seats: number;
  badges: string[];
  image: string;
  accent: string;
}

export const VEHICLES: Vehicle[] = [
  {
    id: 'sport',
    name: 'Kandy GT',
    cls: 'Sports',
    price: 'KC$ 1.8M',
    tagline: 'Colombo’s midnight corner king.',
    desc: 'Light, loud and endlessly tunable. The Kandy GT is the first car every street racer wants and the last one they ever forget.',
    stats: { speed: 78, handling: 84, armor: 36 },
    seats: 2,
    badges: ['DRIFT-TUNED', '2 SEATS', 'RWD'],
    image: 'assets/vehicles/sport.png',
    accent: '#ff2438',
  },
  {
    id: 'super',
    name: 'Nightraptor X',
    cls: 'Super',
    price: 'KC$ 4.2M',
    tagline: 'Gone in half a second.',
    desc: 'Twin turbos, carbon panels and a soundtrack that makes alarms go off. The flagship of the night streets — if you can keep it on the road.',
    stats: { speed: 96, handling: 88, armor: 30 },
    seats: 2,
    badges: ['TWIN TURBO', 'FLAGSHIP', 'AWD'],
    image: 'assets/vehicles/super.png',
    accent: '#ffc94a',
  },
  {
    id: 'muscle',
    name: 'StreetVulture',
    cls: 'Muscle',
    price: 'KC$ 2.1M',
    tagline: 'V8 muscle with a taste for tyre smoke.',
    desc: 'Old-school American iron with a Sri Lankan attitude. It doesn’t corner so much as arrive — sideways, with the rear tyres screaming.',
    stats: { speed: 82, handling: 63, armor: 56 },
    seats: 2,
    badges: ['V8', 'BURNOUT MODE', 'RWD'],
    image: 'assets/vehicles/muscle.png',
    accent: '#ff8b5e',
  },
  {
    id: 'bike',
    name: 'Crimson Fang',
    cls: 'Bikes',
    price: 'KC$ 1.2M',
    tagline: 'Splits traffic like a blade.',
    desc: 'The fastest way through Pettah traffic. Narrow, furious and built for wheelies — just don’t expect it to forgive a mistake.',
    stats: { speed: 88, handling: 93, armor: 14 },
    seats: 2,
    badges: ['LANE SPLITTER', 'WHEELIE', '2 SEATS'],
    image: 'assets/vehicles/bike.png',
    accent: '#ff2438',
  },
  {
    id: 'bus',
    name: 'Redline 138',
    cls: 'City & Service',
    price: 'KC$ 950K',
    tagline: 'Slow. Loud. Unstoppable.',
    desc: 'The iconic red Colombo bus. It won’t win a race, but nothing clears a roadblock like twenty-four seats of pure momentum.',
    stats: { speed: 42, handling: 38, armor: 72 },
    seats: 24,
    badges: ['ICONIC', '24 SEATS', 'PUBLIC TRANSIT'],
    image: 'assets/vehicles/bus.png',
    accent: '#e02233',
  },
  {
    id: 'tuk',
    name: 'Three-Wheel Rocket',
    cls: 'City & Service',
    price: 'KC$ 350K',
    tagline: 'Humble outside. Chaos inside.',
    desc: 'The three-wheeler every Colombo kid grew up in — now with a questionable engine swap. Fits anywhere, parks anywhere, flees anywhere.',
    stats: { speed: 50, handling: 72, armor: 22 },
    seats: 3,
    badges: ['FAN FAVOURITE', '3 SEATS', 'FITS ANYWHERE'],
    image: 'assets/vehicles/tuk.png',
    accent: '#ffc94a',
  },
  {
    id: 'heli',
    name: 'Sky Lance H-9',
    cls: 'Air',
    price: 'KC$ 6.5M',
    tagline: 'Zero respect for traffic.',
    desc: 'Light attack chopper with a searchlight, twin skids and room for a four-person crew. Rooftop helipads are now your personal parking spots.',
    stats: { speed: 90, handling: 72, armor: 60 },
    seats: 4,
    badges: ['SEARCHLIGHT', '4 SEATS', 'VTOL'],
    image: 'assets/vehicles/heli.png',
    accent: '#ff3347',
  },
  {
    id: 'police',
    name: 'City Patrol Cruiser',
    cls: 'Emergency',
    price: 'PD Issued',
    tagline: 'For the few who keep the streets honest.',
    desc: 'Reinforced, radio-equipped and lit up like a festival. Reserved for whitelisted City PD officers — earn the badge and it’s yours for the shift.',
    stats: { speed: 80, handling: 76, armor: 82 },
    seats: 4,
    badges: ['LICENSED ONLY', 'SIREN', 'PIT MANEUVER'],
    image: 'assets/vehicles/police.png',
    accent: '#4aa8ff',
  },
];

export interface Weapon {
  id: string;
  name: string;
  cls: string;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic';
  source: 'Licensed' | 'Black Market';
  desc: string;
  lore: string;
  stats: { damage: number; fireRate: number; range: number; accuracy: number };
  icon: 'pistol' | 'smg' | 'rifle' | 'sniper' | 'machete' | 'grenade';
}

export const WEAPONS: Weapon[] = [
  {
    id: 'pistol',
    name: 'P-9 “Pettah”',
    cls: 'Pistol',
    rarity: 'Common',
    source: 'Licensed',
    desc: 'The everyman’s sidearm. Cheap, loud enough, and always within reach.',
    lore: 'Carried by taxi drivers and off-duty cops alike.',
    stats: { damage: 38, fireRate: 52, range: 34, accuracy: 58 },
    icon: 'pistol',
  },
  {
    id: 'smg',
    name: 'Street Sweeper',
    cls: 'SMG',
    rarity: 'Uncommon',
    source: 'Black Market',
    desc: 'Close-quarters problem solver. Empties a clip before the block knows what happened.',
    lore: 'Favoured by crews who like to make an entrance.',
    stats: { damage: 44, fireRate: 88, range: 30, accuracy: 46 },
    icon: 'smg',
  },
  {
    id: 'rifle',
    name: 'K-47 “Kolonnawa”',
    cls: 'Assault Rifle',
    rarity: 'Rare',
    source: 'Black Market',
    desc: 'The street’s favourite argument. Hits hard, kicks hard, never asks questions.',
    lore: 'A crate of these goes for more than most cars.',
    stats: { damage: 72, fireRate: 68, range: 64, accuracy: 54 },
    icon: 'rifle',
  },
  {
    id: 'sniper',
    name: 'Longbow .308',
    cls: 'Sniper Rifle',
    rarity: 'Epic',
    source: 'Black Market',
    desc: 'Own the rooftops. One breath, one shot, one less problem.',
    lore: 'Heist crews keep one on the building across the street.',
    stats: { damage: 94, fireRate: 18, range: 96, accuracy: 88 },
    icon: 'sniper',
  },
  {
    id: 'machete',
    name: 'Machete',
    cls: 'Melee',
    rarity: 'Common',
    source: 'Licensed',
    desc: 'Quiet, personal and never out of ammo. For negotiations that go south.',
    lore: 'Technically a gardening tool. Technically.',
    stats: { damage: 60, fireRate: 42, range: 8, accuracy: 95 },
    icon: 'machete',
  },
  {
    id: 'grenade',
    name: 'Frag Grenade',
    cls: 'Throwable',
    rarity: 'Rare',
    source: 'Black Market',
    desc: 'Clears a room, a corner, or a bad conversation in three seconds flat.',
    lore: 'Pull pin. Regret nothing. Run.',
    stats: { damage: 90, fireRate: 14, range: 22, accuracy: 40 },
    icon: 'grenade',
  },
];

export interface Gang {
  id: string;
  file: string;
  name: string;
  turf: string;
  motto: string;
  desc: string;
  focus: string[];
  control: number; // 0..100
  accent: string;
  emblem: 'Crown' | 'Skull' | 'Flame' | 'Swords' | 'Anchor';
  status: 'Recruiting' | 'Selective' | 'By invite';
}

export const GANGS: Gang[] = [
  {
    id: 'fort',
    file: 'FILE 01',
    name: 'Fort Syndicate',
    turf: 'Fort & Port City',
    motto: 'Money moves quietly.',
    desc: 'Old-school power in suits and ties. They own the towers, the docks and half the people who run them — and they never raise their voices.',
    focus: ['Business', 'Cargo heists', 'Politics'],
    control: 64,
    accent: '#f2c15a',
    emblem: 'Crown',
    status: 'Selective',
  },
  {
    id: 'pettah',
    file: 'FILE 02',
    name: 'Pettah Kings',
    turf: 'Pettah & Maradana',
    motto: 'Everything has a price.',
    desc: 'Street-smart, loud and everywhere. They know your name, your route and what’s in your glovebox before you park.',
    focus: ['Black market', 'Extortion', 'Info brokering'],
    control: 58,
    accent: '#ff3347',
    emblem: 'Skull',
    status: 'Recruiting',
  },
  {
    id: 'cinnamon',
    file: 'FILE 03',
    name: 'Cinnamon Crew',
    turf: 'Bambalapitiya & Kollupitiya',
    motto: 'Too clean to get caught.',
    desc: 'Young money with fast cars and faster mouths. If there’s a meet, a party or a race, they’re already on the guest list.',
    focus: ['Street racing', 'Nightlife', 'Car meets'],
    control: 47,
    accent: '#ff8b5e',
    emblem: 'Flame',
    status: 'Recruiting',
  },
  {
    id: 'dehiwala',
    file: 'FILE 04',
    name: 'Dehiwala Wolves',
    turf: 'Dehiwala & Mount Lavinia',
    motto: 'The south runs red.',
    desc: 'A tight-knit pack from the southern coast. Ride together, hustle together, and nobody crosses the line alone.',
    focus: ['Turf wars', 'Bike runs', 'Heists'],
    control: 53,
    accent: '#e02233',
    emblem: 'Swords',
    status: 'Recruiting',
  },
  {
    id: 'harbor',
    file: 'FILE 05',
    name: 'Harbor Mafia',
    turf: 'Port City & Mutwal',
    motto: 'The tide brings everything.',
    desc: 'Containers come in, cargo disappears. If it has to cross water or leave the island, they take a cut — no exceptions.',
    focus: ['Smuggling', 'Gun running', 'Laundering'],
    control: 61,
    accent: '#d9d4cc',
    emblem: 'Anchor',
    status: 'By invite',
  },
];

export interface CityEvent {
  id: string;
  title: string;
  weekday: number; // 0 = Sunday
  weekdayLabel: string;
  time: string; // 24h, Colombo time
  timeLabel: string;
  type: string;
  desc: string;
  prize: string;
  accent: string;
}

// Colombo is UTC+5:30 all year round.
export const EVENTS: CityEvent[] = [
  {
    id: 'turf',
    title: 'Turf War: Friday Night Fights',
    weekday: 5,
    weekdayLabel: 'Friday',
    time: '20:00',
    timeLabel: '8:00 PM',
    type: 'GANG EVENT',
    desc: 'Crews clash for district control. Bring numbers, bring nerve, bring your best aim.',
    prize: 'KC$ 500K + turf bonus',
    accent: '#ff2438',
  },
  {
    id: 'heist',
    title: 'Heist Night: Port City Score',
    weekday: 3,
    weekdayLabel: 'Wednesday',
    time: '20:30',
    timeLabel: '8:30 PM',
    type: 'CREW HEIST',
    desc: 'Whitelisted crews plan the big one. Cargo, choppers, getaway drivers — everything on the line.',
    prize: 'Loot split + rare crate',
    accent: '#ffc94a',
  },
  {
    id: 'meet',
    title: 'Midnight Street Kings',
    weekday: 0,
    weekdayLabel: 'Sunday',
    time: '21:00',
    timeLabel: '9:00 PM',
    type: 'CAR MEET + SPRINT',
    desc: 'Galle Face to Mount Lavinia. Clean cars, dirty overtakes and a crowd that never sleeps.',
    prize: 'KC$ 300K + custom plate',
    accent: '#ff8b5e',
  },
  {
    id: 'academy',
    title: 'City PD Academy & Ride-Along',
    weekday: 6,
    weekdayLabel: 'Saturday',
    time: '19:00',
    timeLabel: '7:00 PM',
    type: 'EMERGENCY SERVICES',
    desc: 'Try out for the force, learn the radio codes and ride along on patrol.',
    prize: 'Fast-track interview',
    accent: '#4aa8ff',
  },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: 'What exactly is Koombiyo City?',
    a: 'A GTA V-inspired Minecraft roleplay server set on a custom Colombo District map. You create a character, pick a hustle and live a second life in a block-built Sri Lankan city — cars, guns, gangs, jobs, helicopters and all.',
  },
  {
    q: 'Do I need GTA V to play?',
    a: 'No. Koombiyo City runs on Minecraft (Java + Bedrock). GTA V is only our inspiration for the roleplay systems, missions and city vibe — you never need the game to join.',
  },
  {
    q: 'Is it free to join?',
    a: 'Yes. Joining and whitelisting are completely free. You only need a legitimate Minecraft account and to pass the whitelist review.',
  },
  {
    q: 'Java or Bedrock? And what version?',
    a: 'Both. Use the server address for Java Edition or the Bedrock port for mobile and console. We support the latest 1.21.x release — update to the version shown on the server card before connecting.',
  },
  {
    q: 'Do I need to live in Sri Lanka or speak Sinhala?',
    a: 'Not at all. The map is Colombo, but the city speaks English and players from anywhere are welcome. Local flavour is part of the fun, not a requirement.',
  },
  {
    q: 'How does the whitelist work?',
    a: 'Fill in the four-step application on this site. Your answers are saved with a reference ID so you can track the status. Staff review every application for character effort, rule agreement and seriousness. Accepted players get the green light to connect.',
  },
  {
    q: 'Can I join with friends or start my own gang?',
    a: 'Yes. Apply together and mention your crew in your backstory. Established crews can petition staff for official gang status and turf once they are active in the city.',
  },
  {
    q: 'What gets you denied or banned?',
    a: 'RDM, VDM, metagaming, powergaming, hate speech, cheating or lying on your application. We are here for serious roleplay — one bad actor can ruin a whole city.',
  },
  {
    q: 'Where do I report a bug, player or appeal?',
    a: 'Open a ticket in our Discord. Keep clips of the incident if you can — it makes sorting things out much faster.',
  },
];

export const WHITELIST_RULES: string[] = [
  'Stay in character at all times.',
  'No RDM, VDM or metagaming.',
  'Value your life — every scene has consequences.',
  'No cheats or exploits. Ever.',
  'Respect every citizen, staff included.',
];

export const ARCHETYPES: { id: string; label: string; desc: string }[] = [
  { id: 'Civilian', label: 'Civilian', desc: 'Taxi driver, shopkeeper, fisherman — a normal life in an abnormal city.' },
  { id: 'Hustler', label: 'Hustler', desc: 'Deals, drops and dirty money. You make your own luck.' },
  { id: 'Gang Member', label: 'Gang Member', desc: 'Ride with a crew, hold turf and live by the code.' },
  { id: 'Law Enforcement', label: 'Law Enforcement', desc: 'City PD or paramedic. Keep the streets alive and honest.' },
];

export const EXPERIENCE_LEVELS: { id: string; label: string; desc: string }[] = [
  { id: 'Brand New', label: 'Brand New', desc: 'Never roleplayed before — teach me the ropes.' },
  { id: 'Some RP', label: 'Some RP', desc: 'A few months on other RP servers.' },
  { id: 'Veteran', label: 'Veteran', desc: 'Years of serious RP under my belt.' },
];

export const COUNTRIES: string[] = [
  'Sri Lanka',
  'India',
  'Maldives',
  'United Kingdom',
  'United States',
  'Australia',
  'United Arab Emirates',
  'Canada',
  'Other',
];

export const MIC_OPTIONS: string[] = ['Yes, always', 'Sometimes', 'No mic'];
