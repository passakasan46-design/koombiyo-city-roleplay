export type JobCategory = 'Legal' | 'Emergency' | 'Illegal';

export type JobIconName =
  | 'Car'
  | 'Bus'
  | 'Truck'
  | 'Package'
  | 'Wrench'
  | 'Fish'
  | 'UtensilsCrossed'
  | 'Store'
  | 'Newspaper'
  | 'ShieldCheck'
  | 'HardHat'
  | 'Anchor'
  | 'Shield'
  | 'Siren'
  | 'Search'
  | 'HeartPulse'
  | 'Flame'
  | 'PhoneCall'
  | 'Crosshair'
  | 'KeyRound'
  | 'BadgeDollarSign'
  | 'Gauge'
  | 'Ship'
  | 'Hand'
  | 'Stamp'
  | 'Coins';

export interface JobQuestion {
  id: string;
  q: string;
  hint?: string;
  min: number;
  max: number;
  rows?: number;
}

export interface JobDepartment {
  name: string;
  about: string;
  hq: string;
  ranks: string[];
  requirements: string[];
  gear: string[];
}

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
  icon: JobIconName;
  /** Official department — the whitelist asks for a full job application with these details. */
  dept?: JobDepartment;
  /** Job-specific application questions (official jobs only). */
  questions?: JobQuestion[];
}

export const JOBS: Job[] = [
  // -------------------------------------------------------------------------
  // LEGAL
  // -------------------------------------------------------------------------
  {
    id: 'taxi',
    title: 'Taxi Driver',
    category: 'Legal',
    level: 'Freelance',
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
    level: 'Official',
    pay: 'KC$ 3,000 – 7,000 / shift',
    risk: 1,
    tagline: 'The 138 is always late. Be the legend who isn’t.',
    desc: 'The red bus is a Colombo icon. Pack it with citizens, bounce through Pettah traffic and keep the southbound route rolling.',
    duties: ['Drive the Fort – Dehiwala route', 'Load passengers and collect fares', 'Survive Pettah rush hour'],
    perk: 'Free bus pass for your crew',
    icon: 'Bus',
    dept: {
      name: 'Colombo Transit Authority',
      about: 'The city’s public bus operator. Drivers keep the red buses rolling on time, keep passengers safe and report anything shady they see on the route.',
      hq: 'Depot 138, Pettah',
      ranks: ['Trainee Driver', 'Route Driver', 'Senior Driver', 'Route Inspector', 'Depot Manager'],
      requirements: ['Clean driving record in the city', 'Comfortable RP-ing with crowds of passengers', 'Can stay calm in Pettah rush hour'],
      gear: ['Red bus keys', 'Driver uniform', 'Depot radio'],
    },
    questions: [
      { id: 'route', q: 'How would you handle a drunk passenger causing trouble on your bus?', hint: 'Tell us what your character does step by step.', min: 50, max: 400, rows: 3 },
      { id: 'why', q: 'Why do you want to drive for the Colombo Transit Authority?', hint: 'Give your character a reason — money, routine, a fresh start…', min: 40, max: 300, rows: 3 },
    ],
  },
  {
    id: 'trucker',
    title: 'Container Trucker',
    category: 'Legal',
    level: 'Official',
    pay: 'KC$ 5,000 – 11,000 / delivery',
    risk: 2,
    tagline: 'Port City never sleeps. Neither do the trucks.',
    desc: 'Haul containers between Port City, Pettah warehouses and the southern districts. Heavy load, tight deadline, big money.',
    duties: ['Move containers from the port to city warehouses', 'Follow the assigned route and delivery slip', 'Report damaged cargo or suspicious pickups'],
    perk: 'Company truck + fuel card',
    icon: 'Truck',
    dept: {
      name: 'Port City Logistics',
      about: 'The freight arm of the harbor. Truckers move the goods that keep Colombo running — and occasionally get asked to move things that aren’t on the manifest.',
      hq: 'Gate 4, Port City',
      ranks: ['Loader', 'City Driver', 'Long-haul Driver', 'Fleet Captain', 'Dispatch Boss'],
      requirements: ['Serious attitude about cargo RP', 'Willing to follow company route rules', 'No priors for cargo theft'],
      gear: ['Container truck', 'Port gate pass', 'Delivery slips'],
    },
    questions: [
      { id: 'cargo', q: 'A customer offers extra cash to move a crate with no paperwork. What do you do?', hint: 'Show us where your character’s line is.', min: 50, max: 400, rows: 3 },
      { id: 'why', q: 'Why do you want to work the port routes?', min: 40, max: 300, rows: 3 },
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery Rider',
    category: 'Legal',
    level: 'Freelance',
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
    level: 'Official',
    pay: 'KC$ 4,000 – 9,000 / shift',
    risk: 1,
    tagline: 'Every street racer needs a guy.',
    desc: 'Cars get wrecked. You get paid. Open a garage or work the midnight pit stops repairing and tuning the city’s fastest rides.',
    duties: ['Repair and tune player vehicles', 'Install performance parts', 'Run midnight pit stops at street races'],
    perk: '20% off your own upgrades',
    icon: 'Wrench',
    dept: {
      name: 'Colombo Tuners Guild',
      about: 'The certified mechanics’ guild. Members run the city’s public garages, tune civilian cars and keep the police fleet on the road. Guild gear comes with serious trust — and serious temptation.',
      hq: 'Tuners Yard, Borella',
      ranks: ['Apprentice', 'Garage Mechanic', 'Master Tuner', 'Guild Inspector', 'Guild Master'],
      requirements: ['Will only do honest work on customer cars', 'No installing parts for criminals on the job', 'Comfortable explaining repairs in RP'],
      gear: ['Guild wrench set', 'Garage bay keys', 'Tuning laptop'],
    },
    questions: [
      { id: 'tune', q: 'A racer asks you to tune a car that was obviously stolen. What does your character do?', min: 50, max: 400, rows: 3 },
      { id: 'why', q: 'What made your character want to turn wrenches for a living?', min: 40, max: 300, rows: 3 },
    ],
  },
  {
    id: 'fisherman',
    title: 'Fisherman',
    category: 'Legal',
    level: 'Freelance',
    pay: 'KC$ 1,500 – 5,000 / catch',
    risk: 1,
    tagline: 'Early mornings. Big catches. Quiet money.',
    desc: 'Head out to the harbor at dawn, sell your catch at Pettah market and keep your eyes open for whatever the tide drags in.',
    duties: ['Head out to the harbor at dawn', 'Sell your catch at the market', 'Report — or ignore — what you find in the nets'],
    perk: 'Rare catch bonuses + harbor boat access',
    icon: 'Fish',
  },
  {
    id: 'chef',
    title: 'Kottu Chef',
    category: 'Legal',
    level: 'Freelance',
    pay: 'KC$ 2,000 – 6,500 / shift',
    risk: 1,
    tagline: 'You hear the kottu beat before you see the queue.',
    desc: 'Run a street kitchen from Galle Face to Pettah. Chop, fry, plate and build a food stall that citizens actually cross the city for.',
    duties: ['Prep and serve kottu, hoppers and short eats', 'Build a regular customer base', 'Keep your stall clean and stocked'],
    perk: 'Own food stall licence + free meal for crew',
    icon: 'UtensilsCrossed',
  },
  {
    id: 'shopkeeper',
    title: 'Shop Clerk',
    category: 'Legal',
    level: 'Freelance',
    pay: 'KC$ 1,800 – 4,500 / shift',
    risk: 1,
    tagline: 'Everything has a price. Even the last packet of milk powder.',
    desc: 'Stock shelves, serve customers and keep the till balanced. A quiet job until a robbery walks through the door.',
    duties: ['Open and run a city shop or kade', 'Price and sell stock to citizens', 'Call the police if someone tries to rob you'],
    perk: 'Wholesale stock prices',
    icon: 'Store',
  },
  {
    id: 'journalist',
    title: 'City Journalist',
    category: 'Legal',
    level: 'Freelance',
    pay: 'KC$ 3,000 – 8,000 / story',
    risk: 2,
    tagline: 'The truth prints at midnight.',
    desc: 'Chase the stories the city whispers about — gang hits, police raids, street races. Get close, get it on paper and try not to become the headline.',
    duties: ['Follow breaking stories around the city', 'Interview citizens, cops and crews', 'Publish news the whole city reads'],
    perk: 'Press pass + media pay per story',
    icon: 'Newspaper',
  },
  {
    id: 'security',
    title: 'Security Guard',
    category: 'Legal',
    level: 'Freelance',
    pay: 'KC$ 3,500 – 7,500 / shift',
    risk: 2,
    tagline: 'Stand tall. Watch the door.',
    desc: 'Guard buildings, events and construction sites. You are not the police — you observe, report and only step in when you have to.',
    duties: ['Guard a venue, bank or event', 'Monitor entrances and watch for trouble', 'Call in threats before they turn into a firefight'],
    perk: 'Company uniform + flashlight and baton',
    icon: 'ShieldCheck',
  },
  {
    id: 'construction',
    title: 'Construction Worker',
    category: 'Legal',
    level: 'Freelance',
    pay: 'KC$ 2,500 – 6,000 / shift',
    risk: 2,
    tagline: 'Colombo is building. Get on the crew.',
    desc: 'Port City, highway flyovers, city towers — the skyline is growing and someone has to build it. Heavy machinery, heavy paychecks.',
    duties: ['Work building sites across Port City and the city', 'Move materials and operate machinery', 'Follow site safety rules'],
    perk: 'Hard hat + site machinery access',
    icon: 'HardHat',
  },
  {
    id: 'dockhand',
    title: 'Harbor Dockhand',
    category: 'Legal',
    level: 'Freelance',
    pay: 'KC$ 2,800 – 6,000 / shift',
    risk: 2,
    tagline: 'The harbor sees everything.',
    desc: 'Load and unload ships, tie lines and manage cargo at the Colombo harbor. The pay is steady — and the docks are full of people who know things.',
    duties: ['Load and unload incoming cargo', 'Operate the dockside cranes and carts', 'Report contraband or suspicious boats'],
    perk: 'Harbor access + boat ride discounts',
    icon: 'Anchor',
  },

  // -------------------------------------------------------------------------
  // EMERGENCY — whitelisted departments
  // -------------------------------------------------------------------------
  {
    id: 'police',
    title: 'Police Officer',
    category: 'Emergency',
    level: 'Official',
    pay: 'KC$ 5,000 – 10,000 / shift',
    risk: 4,
    tagline: 'The city needs badges it can trust.',
    desc: 'Patrol the streets, investigate crews and answer the calls nobody else wants. The badge is heavy — and the city is watching.',
    duties: ['Patrol districts and respond to heists', 'Investigate gangs and collect evidence', 'Run checkpoints and high-speed pursuits'],
    perk: 'City Patrol Cruiser, radio and service pistol',
    icon: 'Shield',
    dept: {
      name: 'Colombo City Police (CCP)',
      about: 'The main law enforcement department of the city. Officers enforce the law, protect citizens and build cases against crews — strictly by the book, with no corruption allowed on duty.',
      hq: 'Police HQ, Fort',
      ranks: ['Cadet', 'Constable', 'Sergeant', 'Inspector', 'Deputy Chief'],
      requirements: ['Must pass a staff interview / academy ride-along', 'No corrupt-cop RP without staff approval', 'Must know the basic penal code and arrest procedure', 'Mic required for radio patrols'],
      gear: ['Patrol cruiser', 'Police radio', 'Service pistol + cuffs'],
    },
    questions: [
      { id: 'stop', q: 'You pull over a car that matches the description of a getaway vehicle. How do you approach the stop?', hint: 'Talk us through your first steps — safety, backup, questions.', min: 60, max: 500, rows: 4 },
      { id: 'corrupt', q: 'What is your character’s view on police corruption?', hint: 'We want officers who keep the badge clean.', min: 40, max: 300, rows: 3 },
      { id: 'why', q: 'Why does your character want to join the CCP?', min: 40, max: 300, rows: 3 },
    ],
  },
  {
    id: 'traffic',
    title: 'Traffic Police',
    category: 'Emergency',
    level: 'Official',
    pay: 'KC$ 4,500 – 8,500 / shift',
    risk: 3,
    tagline: 'Lights on. Streets moving.',
    desc: 'Keep Colombo traffic alive. Run checkpoints, chase reckless drivers, clear crash scenes and work the big city events.',
    duties: ['Run checkpoints and speed traps', 'Manage crashes and road closures', 'Pursue reckless drivers — and stop street races'],
    perk: 'Traffic bike + checkpoint gear',
    icon: 'Siren',
    dept: {
      name: 'CCP Traffic Division',
      about: 'The road arm of the City Police. Traffic division officers handle checkpoints, accidents and chases, and back up patrol officers on major incidents.',
      hq: 'Colombo Traffic Office, Borella',
      ranks: ['Traffic Cadet', 'Road Constable', 'Corporal', 'Traffic Sergeant', 'Chief Traffic Inspector'],
      requirements: ['Serious approach to chases and stops', 'Cannot be part of illegal street racing crews', 'Mic required for radio traffic'],
      gear: ['Traffic motorbike', 'Court booking pad', 'Traffic vest + radio'],
    },
    questions: [
      { id: 'chase', q: 'A street racer blows through your checkpoint at 120 km/h. What is your move?', min: 60, max: 500, rows: 4 },
      { id: 'why', q: 'Why did your character choose the traffic division?', min: 40, max: 300, rows: 3 },
    ],
  },
  {
    id: 'detective',
    title: 'CID Detective',
    category: 'Emergency',
    level: 'Official',
    pay: 'KC$ 7,000 – 13,000 / case',
    risk: 4,
    tagline: 'No sirens. Just questions.',
    desc: 'Work the cases other officers cannot. Interview witnesses, follow suspects, build evidence and take down crews from the inside.',
    duties: ['Investigate gang activity and major crimes', 'Interview witnesses and suspects', 'Build cases for raids and warrants'],
    perk: 'Unmarked car + wire and evidence kit',
    icon: 'Search',
    dept: {
      name: 'Criminal Investigation Department (CID)',
      about: 'The plainclothes investigative arm of the CCP. Detectives take over complex cases — heists, gun running, organized crews — and turn street chaos into solid cases. Promotion to CID is by staff recommendation.',
      hq: 'CID Office, Fort',
      ranks: ['CID Trainee', 'Detective', 'Senior Detective', 'Chief Inspector', 'Head of CID'],
      requirements: ['Must first serve in the CCP for at least two weeks', 'Strong RP and evidence handling', 'No metagaming — evidence must come from in-city RP', 'Staff recommendation required'],
      gear: ['Unmarked car', 'Wire + recorder', 'Evidence kit'],
    },
    questions: [
      { id: 'case', q: 'Describe how your detective would build a case against a suspected gun-running crew.', hint: 'Think about informants, surveillance, evidence and warrants.', min: 70, max: 600, rows: 4 },
      { id: 'meta', q: 'What does “no metagaming” mean while running an investigation?', min: 50, max: 400, rows: 3 },
    ],
  },
  {
    id: 'ems',
    title: 'Paramedic',
    category: 'Emergency',
    level: 'Official',
    pay: 'KC$ 4,000 – 8,000 / shift',
    risk: 2,
    tagline: 'Lights on. Keep them breathing.',
    desc: 'When the city goes loud, you’re the calm voice on the radio. Respond to 911 calls, stabilize patients and work alongside City PD.',
    duties: ['Respond to 911 calls across the district', 'Stabilize and transport patients', 'Coordinate with City PD at crime scenes'],
    perk: 'Emergency vehicle access + hospital fast lane',
    icon: 'HeartPulse',
    dept: {
      name: 'Lanka EMS',
      about: 'The city ambulance service. Paramedics respond to medical calls, car crashes and shootouts, treat patients on scene and drive them to hospital. Neutral by rule — you treat everyone, even the people police are chasing.',
      hq: 'Lanka EMS Base, Kollupitiya',
      ranks: ['Trainee EMT', 'Paramedic', 'Senior Paramedic', 'EMS Supervisor', 'Chief Paramedic'],
      requirements: ['Stay calm and in character under pressure', 'Must treat every patient — even suspects', 'Mic required for dispatch radio'],
      gear: ['Ambulance', 'Medic bag + defibrillator', 'EMS radio + uniform'],
    },
    questions: [
      { id: 'scene', q: 'You arrive at a shootout and find two injured players — one is a wanted suspect. What do you do?', min: 60, max: 500, rows: 4 },
      { id: 'why', q: 'Why does your character want to become a paramedic?', min: 40, max: 300, rows: 3 },
    ],
  },
  {
    id: 'fire',
    title: 'Firefighter',
    category: 'Emergency',
    level: 'Official',
    pay: 'KC$ 4,000 – 8,000 / shift',
    risk: 4,
    tagline: 'When everyone runs out, you run in.',
    desc: 'Fires, crashes and rescues. Suit up, grab the hose and keep Colombo from burning down — whether it was an accident or arson.',
    duties: ['Respond to fire and rescue calls', 'Extinguish fires and rescue trapped citizens', 'Investigate suspicious fires with the police'],
    perk: 'Fire truck + full rescue gear',
    icon: 'Flame',
    dept: {
      name: 'Colombo Fire & Rescue',
      about: 'The city fire service. Firefighters tackle blazes, car wrecks and rescues, and work with the police to spot arson. Heavy gear, heavy pressure, heroic scenes.',
      hq: 'Central Fire Station, Pettah',
      ranks: ['Fire Recruit', 'Firefighter', 'Driver/Operator', 'Fire Lieutenant', 'Station Chief'],
      requirements: ['Must be comfortable with action-heavy RP', 'Follow scene safety (no reckless firefighting)', 'Mic required for radio dispatch'],
      gear: ['Fire truck', 'Turnout gear + SCBA', 'Hose, axe and radio'],
    },
    questions: [
      { id: 'scene', q: 'A building fire is spreading and someone is reported trapped inside. Describe your first five minutes on scene.', min: 60, max: 500, rows: 4 },
      { id: 'why', q: 'Why did your character become a firefighter?', min: 40, max: 300, rows: 3 },
    ],
  },
  {
    id: 'dispatcher',
    title: '911 Dispatcher',
    category: 'Emergency',
    level: 'Official',
    pay: 'KC$ 3,000 – 6,000 / shift',
    risk: 1,
    tagline: 'Every 911 call starts with your voice.',
    desc: 'Take the calls, keep the calm and send the right units. The whole city runs on your radio — you just never leave the desk.',
    duties: ['Answer 911 calls and log the details', 'Dispatch police, EMS and fire to the right place', 'Keep the radio calm during big incidents'],
    perk: 'Dispatch radio + full city alert access',
    icon: 'PhoneCall',
    dept: {
      name: 'Emergency Communications Centre',
      about: 'The 911 control room that connects citizens to police, EMS and fire. Dispatchers are the voice in every officer’s ear — they log calls, send units and keep the channels organised.',
      hq: 'City Control Room, Fort',
      ranks: ['Trainee Operator', 'Dispatcher', 'Senior Dispatcher', 'Shift Supervisor', 'Operations Manager'],
      requirements: ['Clear, calm voice on the radio', 'Good knowledge of all 10 districts and landmarks', 'Mic required — this job is all voice'],
      gear: ['Dispatch console', 'Radio headset', 'City alert log'],
    },
    questions: [
      { id: 'call', q: 'A caller whispers they are hiding inside a store during a robbery. How do you handle the call?', min: 60, max: 500, rows: 4 },
      { id: 'why', q: 'Why do you want to work in the 911 control room?', min: 40, max: 300, rows: 3 },
    ],
  },

  // -------------------------------------------------------------------------
  // ILLEGAL
  // -------------------------------------------------------------------------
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
  {
    id: 'racer',
    title: 'Street Racer',
    category: 'Illegal',
    level: 'Freelance',
    pay: 'KC$ 4,000 – 12,000 / race',
    risk: 3,
    tagline: 'Lose the cops. Win the purse.',
    desc: 'Midnight sprints on Galle Face, Galle Road and the port highway. Race for pink slips, cash and the kind of reputation police remember.',
    duties: ['Race in illegal city sprints', 'Tune and hide your car from police', 'Win wagers against rival drivers'],
    perk: 'Invites to underground race meets',
    icon: 'Gauge',
  },
  {
    id: 'smuggler',
    title: 'Sea Smuggler',
    category: 'Illegal',
    level: 'High Risk',
    pay: 'KC$ 9,000 – 22,000 / run',
    risk: 5,
    tagline: 'The sea keeps secrets.',
    desc: 'Run contraband along the coast at night — harbor to Mount Lavinia — dodging patrols and unloading on quiet beaches.',
    duties: ['Move cargo by boat along the coast', 'Avoid harbor patrols and police boats', 'Deliver to buyers on the beach'],
    perk: 'Hidden boat stash + coastal drop maps',
    icon: 'Ship',
  },
  {
    id: 'pickpocket',
    title: 'Pickpocket',
    category: 'Illegal',
    level: 'Starter',
    pay: 'KC$ 1,500 – 6,000 / haul',
    risk: 2,
    tagline: 'Light fingers. Heavy pockets.',
    desc: 'Pettah market and Fort station are full of busy people with careless pockets. Small scores, fast feet and a first step into the underworld.',
    duties: ['Lift wallets and phones in busy crowds', 'Fence items to a shady buyer', 'Run when someone notices'],
    perk: 'Quick-fingers tutorial + buyer contacts',
    icon: 'Hand',
  },
  {
    id: 'forger',
    title: 'Document Forger',
    category: 'Illegal',
    level: 'Skilled',
    pay: 'KC$ 5,000 – 12,000 / job',
    risk: 3,
    tagline: 'If it has a stamp, it can be faked.',
    desc: 'Fake licences, gun permits and business papers for criminals and shady businesses. The pen is mightier than the pistol — and harder to trace.',
    duties: ['Make fake IDs, licences and permits', 'Sell paperwork to crews and businesses', 'Keep your workshop hidden from police'],
    perk: 'Forgery workshop + fake document samples',
    icon: 'Stamp',
  },
  {
    id: 'loanshark',
    title: 'Loan Shark',
    category: 'Illegal',
    level: 'Skilled',
    pay: 'KC$ 4,000 – 15,000 / week',
    risk: 3,
    tagline: 'Everybody pays back. Eventually.',
    desc: 'Lend money to desperate citizens, set your own interest and collect what you are owed. When they don’t pay, you call your “friends”.',
    duties: ['Lend money with heavy interest', 'Collect debts on time', 'Send enforcers after late payers'],
    perk: 'Debt book + collection contacts',
    icon: 'Coins',
  },
];

export const OFFICIAL_JOBS = JOBS.filter((j) => Boolean(j.dept));

export const JOB_COUNTS = {
  All: JOBS.length,
  Legal: JOBS.filter((j) => j.category === 'Legal').length,
  Emergency: JOBS.filter((j) => j.category === 'Emergency').length,
  Illegal: JOBS.filter((j) => j.category === 'Illegal').length,
};
