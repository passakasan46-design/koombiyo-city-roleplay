import { WHITELIST_WEBHOOK_URL } from '../config';
import { getJob, questionsForJob } from './types';
import {
  EMPTY_FORM,
  EMPTY_ORDER,
  ORDER_STATUS_LABELS,
  STATUS_LABELS,
  type AppForm,
  type AppStatus,
  type Application,
  type Order,
  type OrderForm,
  type OrderStatus,
} from './types';

export * from './types';

const APPS_KEY = 'kc_whitelist_apps_v1';
const ORDERS_KEY = 'kc_store_orders_v1';
const DRAFT_KEY = 'kc_whitelist_draft_v1';
const REFS_KEY = 'kc_my_refs_v1';
const ORDER_REFS_KEY = 'kc_my_order_refs_v1';
const ADMIN_KEY = 'kc_admin_authed_v1';

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // storage unavailable (private mode / quota) — fail quietly, app still works in memory
  }
}

function removeRaw(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function makeRef(prefix: string, existing: string[] = []): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const taken = new Set(existing);
  for (let attempt = 0; attempt < 20; attempt++) {
    let ref = `${prefix}-`;
    const bytes = new Uint8Array(6);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    for (let i = 0; i < bytes.length; i++) ref += alphabet[bytes[i] % alphabet.length];
    if (!taken.has(ref)) return ref;
  }
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

// ---------------------------------------------------------------------------
// Sample data (local demo mode only)
// ---------------------------------------------------------------------------
function sampleApps(now: number): Application[] {
  const hour = 3600_000;
  const day = 24 * hour;
  const base = (over: Partial<Application>): Application => {
    const job = getJob(over.jobId ?? '');
    return {
      ...EMPTY_FORM,
      ...over,
      jobTitle: job?.title ?? over.jobTitle ?? '',
      jobCategory: job?.category ?? over.jobCategory ?? '',
      jobAnswers: over.jobAnswers ?? {},
      adminNote: '',
      uid: '',
      email: '',
      rulesAgreed: true,
      originalAgreed: true,
      updatedAt: over.createdAt ?? now,
    } as Application;
  };
  return [
    base({
      id: 'KC-7F3A19',
      createdAt: now - 2 * hour,
      updatedAt: now - 1 * hour,
      status: 'pending',
      sample: true,
      fullName: 'Dinuka Perera',
      age: '19',
      country: 'Sri Lanka',
      discord: 'dinuka_rp',
      minecraft: 'DinukaPlays',
      characterName: 'Kavi “Taxi” Silva',
      gang: 'Independent / Undecided',
      jobId: 'taxi',
      jobAnswers: {
        plan: 'Night-shift taxi around Fort, Kollupitiya and Dehiwala. I want to be the driver citizens call by name — chatty fares, clean cab, the occasional high-speed fare when someone is in a hurry.',
      },
      backstory:
        'Kavi grew up in Wellawatte watching night-shift taxis roll past his father’s tea kade. He knows every lane from Fort to Dehiwala and every fare dodger in between. These days he drives the red-plate Kandy GT at night and listens to far too much gossip.',
      experience: 'Some RP',
      hoursPerWeek: '10 – 20 hours',
      hasMic: 'Yes, always',
      whyJoin:
        'I have played on a few RP servers but nothing with a Sri Lankan map. I want to build a proper taxi storyline and eventually run a small cab company with friends.',
    }),
    base({
      id: 'KC-M2Q8C4',
      createdAt: now - 1 * day,
      updatedAt: now - 20 * hour,
      status: 'review',
      sample: true,
      fullName: 'Sahan Fernando',
      age: '22',
      country: 'Sri Lanka',
      discord: 'sahan.fdo',
      minecraft: 'SahanFDO',
      characterName: 'Rylan “Echo” Fernando',
      gang: 'Dehiwala Wolves',
      jobId: 'fire',
      jobAnswers: {
        scene:
          'Rylan grabs the breathing kit, checks the building layout and sends one firefighter with the hose through the back entrance while he clears the stairwell. He calls for the ladder truck and asks PD to hold the crowd back.',
        why: 'He grew up watching the Pettah fire station from his uncle’s shop and never forgot the crews running into a burning row of buildings.',
      },
      backstory:
        'Rylan came up fixing bikes in a Dehiwala garage and learned that loyalty is the only currency that never devalues. He runs small jobs for the Wolves and is trying to earn a seat at the table without getting anyone hurt.',
      experience: 'Veteran',
      hoursPerWeek: '20+ hours',
      hasMic: 'Yes, always',
      whyJoin:
        'The gang and turf systems look like the closest thing to GTA Online roleplay in Minecraft. I want to help grow the Dehiwala Wolves as a serious, story-driven crew.',
      adminNote: 'Strong backstory. Firefighter answers are solid — double-check hours on Saturday.',
    }),
    base({
      id: 'KC-9XK2T7',
      createdAt: now - 2 * day,
      updatedAt: now - 3 * hour,
      status: 'accepted',
      sample: true,
      fullName: 'Tharindu Jayasuriya',
      age: '25',
      country: 'United Kingdom',
      discord: 'tjayasuriya',
      minecraft: 'T_Jaya',
      characterName: 'Ofc. Ruwan Bandara',
      gang: 'Independent / Undecided',
      jobId: 'police',
      jobAnswers: {
        stop: 'Ruwan radios the plate in, waits for backup before approaching and takes the driver’s side rear quarter with the door covered. He speaks calmly, asks for licence and registration, and only escalates if the driver reaches for something.',
        corrupt: 'He believes every officer who takes a bribe steals from the citizens. If he catches a colleague on the take, he reports it to Internal Affairs.',
        why: 'After his brother was hurt in a Pettah robbery he wanted to be the officer who actually shows up on time.',
      },
      backstory:
        'Ruwan left a quiet career in insurance after his brother was hurt in a Pettah robbery. He joined City PD to prove that a badge can still mean something in Colombo. Calm under pressure, painfully by the book.',
      experience: 'Veteran',
      hoursPerWeek: '10 – 20 hours',
      hasMic: 'Yes, always',
      whyJoin:
        'I love serious law-enforcement RP and the time zone here (evening for me) suits the weekly events. I would like to help run the Saturday PD academy sessions.',
      adminNote: 'Accepted — interview passed. Welcome to City PD.',
    }),
    base({
      id: 'KC-3KDR56',
      createdAt: now - 4 * day,
      updatedAt: now - 3 * day,
      status: 'rejected',
      sample: true,
      fullName: 'Alex Carter',
      age: '15',
      country: 'United States',
      discord: 'alexc_123',
      minecraft: 'AlexCarterYT',
      characterName: 'Shadow',
      gang: 'Harbor Mafia',
      jobId: 'gunrunner',
      jobAnswers: {
        plan: 'Sell guns to everyone and rob people who dont pay.',
      },
      backstory:
        'Shadow is a mystery. Nobody knows his past and he likes it that way. He shoots first, asks later and takes whatever he wants.',
      experience: 'Brand New',
      hoursPerWeek: '5 – 10 hours',
      hasMic: 'Sometimes',
      whyJoin: 'I want to rob banks and be in the best gang.',
      adminNote: 'Denied — low-effort backstory, powergaming tone, below minimum age.',
    }),
  ];
}

function sampleOrders(now: number): Order[] {
  const hour = 3600_000;
  return [
    {
      ...EMPTY_ORDER,
      id: 'ORD-7K2M9Q',
      createdAt: now - 5 * hour,
      updatedAt: now - 4 * hour,
      status: 'pending',
      adminNote: '',
      uid: '',
      email: 'dinuka@example.com',
      sample: true,
      itemId: 'vip-silver',
      itemName: 'VIP Silver',
      itemCategory: 'Ranks',
      price: 1200,
      minecraft: 'DinukaPlays',
      discord: 'dinuka_rp',
      note: 'Paid via bank transfer — slip sent in Discord ticket.',
    },
    {
      ...EMPTY_ORDER,
      id: 'ORD-3XW8TA',
      createdAt: now - 2 * 24 * hour,
      updatedAt: now - 2 * 24 * hour,
      status: 'delivered',
      adminNote: 'Delivered in-game, confirmed by player.',
      uid: '',
      email: 'sahan@example.com',
      sample: true,
      itemId: 'gang-registration',
      itemName: 'Gang Registration',
      itemCategory: 'Gangs',
      price: 3500,
      minecraft: 'SahanFDO',
      discord: 'sahan.fdo',
      note: 'Crew: Dehiwala Wolves. Tag: [WOLF]',
    },
  ];
}

// ---------------------------------------------------------------------------
// Normalisation (local storage shape + old drafts)
// ---------------------------------------------------------------------------
function normalizeApp(raw: Partial<Application>): Application {
  const job = getJob(String(raw.jobId ?? ''));
  const answers = raw.jobAnswers && typeof raw.jobAnswers === 'object' ? raw.jobAnswers : {};
  return {
    ...EMPTY_FORM,
    ...raw,
    jobAnswers: answers,
    id: String(raw.id ?? 'KC-UNKNOWN'),
    createdAt: Number(raw.createdAt ?? Date.now()),
    updatedAt: Number(raw.updatedAt ?? raw.createdAt ?? Date.now()),
    status: (raw.status as AppStatus) ?? 'pending',
    adminNote: String(raw.adminNote ?? ''),
    jobTitle: job?.title ?? String(raw.jobTitle ?? ''),
    jobCategory: job?.category ?? String(raw.jobCategory ?? ''),
    uid: String(raw.uid ?? ''),
    email: String(raw.email ?? ''),
    rulesAgreed: Boolean(raw.rulesAgreed),
    originalAgreed: Boolean(raw.originalAgreed),
  };
}

function normalizeOrder(raw: Partial<Order>): Order {
  return {
    ...EMPTY_ORDER,
    ...raw,
    id: String(raw.id ?? 'ORD-UNKNOWN'),
    createdAt: Number(raw.createdAt ?? Date.now()),
    updatedAt: Number(raw.updatedAt ?? raw.createdAt ?? Date.now()),
    status: (raw.status as OrderStatus) ?? 'pending',
    adminNote: String(raw.adminNote ?? ''),
    price: Number(raw.price ?? 0),
    uid: String(raw.uid ?? ''),
    email: String(raw.email ?? ''),
  };
}

// ---------------------------------------------------------------------------
// Local (demo) storage — used when Firebase is not configured
// ---------------------------------------------------------------------------
export function localLoadApps(): Application[] {
  const raw = readRaw(APPS_KEY);
  if (raw === null) {
    const seeded = sampleApps(Date.now());
    writeRaw(APPS_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((x) => normalizeApp(x as Partial<Application>));
  } catch {
    // corrupted storage — fall through to re-seed
  }
  const seeded = sampleApps(Date.now());
  writeRaw(APPS_KEY, JSON.stringify(seeded));
  return seeded;
}

export function localSaveApps(apps: Application[]) {
  writeRaw(APPS_KEY, JSON.stringify(apps));
}

export function localCreateApp(form: AppForm): Application {
  const apps = localLoadApps();
  const now = Date.now();
  const job = getJob(form.jobId);
  const app: Application = {
    ...form,
    fullName: form.fullName.trim(),
    discord: form.discord.trim(),
    minecraft: form.minecraft.trim(),
    characterName: form.characterName.trim(),
    backstory: form.backstory.trim(),
    whyJoin: form.whyJoin.trim(),
    jobId: form.jobId,
    jobTitle: job?.title ?? '',
    jobCategory: job?.category ?? '',
    jobAnswers: Object.fromEntries(Object.entries(form.jobAnswers).map(([k, v]) => [k, String(v ?? '').trim()])),
    uid: '',
    email: '',
    id: makeRef('KC', apps.map((a) => a.id)),
    createdAt: now,
    updatedAt: now,
    status: 'pending',
    adminNote: '',
  };
  localSaveApps([app, ...apps]);
  addMyRef(app.id);
  void forwardToWebhook(app);
  return app;
}

export function localUpdateApp(id: string, patch: Partial<Application>): Application | null {
  const apps = localLoadApps();
  let updated: Application | null = null;
  const next = apps.map((a) => {
    if (a.id !== id) return a;
    updated = { ...a, ...patch, id: a.id, updatedAt: Date.now() };
    return updated;
  });
  if (updated) localSaveApps(next);
  return updated;
}

export function localDeleteApp(id: string) {
  localSaveApps(localLoadApps().filter((a) => a.id !== id));
  removeMyRef(id);
}

export function localResetApps(): Application[] {
  const seeded = sampleApps(Date.now());
  localSaveApps(seeded);
  return seeded;
}

export function localFindApp(ref: string): Application | null {
  const key = ref.trim().toUpperCase();
  if (!key) return null;
  return localLoadApps().find((a) => a.id.toUpperCase() === key) ?? null;
}

export function localLoadOrders(): Order[] {
  const raw = readRaw(ORDERS_KEY);
  if (raw === null) {
    const seeded = sampleOrders(Date.now());
    writeRaw(ORDERS_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map((x) => normalizeOrder(x as Partial<Order>));
  } catch {
    // re-seed below
  }
  const seeded = sampleOrders(Date.now());
  writeRaw(ORDERS_KEY, JSON.stringify(seeded));
  return seeded;
}

export function localSaveOrders(orders: Order[]) {
  writeRaw(ORDERS_KEY, JSON.stringify(orders));
}

export function localCreateOrder(form: OrderForm): Order {
  const orders = localLoadOrders();
  const now = Date.now();
  const order: Order = {
    ...form,
    minecraft: form.minecraft.trim(),
    discord: form.discord.trim(),
    note: form.note.trim(),
    uid: '',
    email: '',
    id: makeRef('ORD', orders.map((o) => o.id)),
    createdAt: now,
    updatedAt: now,
    status: 'pending',
    adminNote: '',
  };
  localSaveOrders([order, ...orders]);
  addMyOrderRef(order.id);
  void forwardOrderToWebhook(order);
  return order;
}

export function localUpdateOrder(id: string, patch: Partial<Order>): Order | null {
  const orders = localLoadOrders();
  let updated: Order | null = null;
  const next = orders.map((o) => {
    if (o.id !== id) return o;
    updated = { ...o, ...patch, id: o.id, updatedAt: Date.now() };
    return updated;
  });
  if (updated) localSaveOrders(next);
  return updated;
}

export function localDeleteOrder(id: string) {
  localSaveOrders(localLoadOrders().filter((o) => o.id !== id));
  removeMyOrderRef(id);
}

export function localResetOrders(): Order[] {
  const seeded = sampleOrders(Date.now());
  localSaveOrders(seeded);
  return seeded;
}

// ---------------------------------------------------------------------------
// Local refs (applications / orders submitted from this device)
// ---------------------------------------------------------------------------
function readList(key: string): string[] {
  const raw = readRaw(key);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    // ignore
  }
  return [];
}

export function getMyRefs(): string[] {
  return readList(REFS_KEY);
}

function addMyRef(id: string) {
  const refs = getMyRefs().filter((r) => r !== id);
  refs.unshift(id);
  writeRaw(REFS_KEY, JSON.stringify(refs.slice(0, 8)));
}

function removeMyRef(id: string) {
  writeRaw(REFS_KEY, JSON.stringify(getMyRefs().filter((r) => r !== id)));
}

export function getMyOrderRefs(): string[] {
  return readList(ORDER_REFS_KEY);
}

export function addMyOrderRef(id: string) {
  const refs = getMyOrderRefs().filter((r) => r !== id);
  refs.unshift(id);
  writeRaw(ORDER_REFS_KEY, JSON.stringify(refs.slice(0, 12)));
}

function removeMyOrderRef(id: string) {
  writeRaw(ORDER_REFS_KEY, JSON.stringify(getMyOrderRefs().filter((r) => r !== id)));
}

// ---------------------------------------------------------------------------
// Draft autosave
// ---------------------------------------------------------------------------
export interface Draft {
  form: AppForm;
  step: number;
  savedAt: number;
}

export function loadDraft(): Draft | null {
  const raw = readRaw(DRAFT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<Draft>;
    if (!parsed || typeof parsed !== 'object' || !parsed.form) return null;
    const merged = { ...EMPTY_FORM, ...parsed.form } as AppForm;
    if (!merged.jobAnswers || typeof merged.jobAnswers !== 'object') merged.jobAnswers = {};
    return {
      form: merged,
      step: Math.min(4, Math.max(0, Number(parsed.step) || 0)),
      savedAt: Number(parsed.savedAt) || Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft) {
  writeRaw(DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft() {
  removeRaw(DRAFT_KEY);
}

export function isFormDirty(form: AppForm): boolean {
  return (Object.keys(EMPTY_FORM) as (keyof AppForm)[]).some((k) => {
    if (k === 'jobAnswers') return Object.values(form.jobAnswers ?? {}).some((v) => v.trim().length > 0);
    return form[k] !== EMPTY_FORM[k];
  });
}

// ---------------------------------------------------------------------------
// Admin session (local demo gate only — cloud mode uses Google sign-in)
// ---------------------------------------------------------------------------
export function isAdminAuthed(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAdminAuthed(v: boolean) {
  try {
    if (v) window.sessionStorage.setItem(ADMIN_KEY, '1');
    else window.sessionStorage.removeItem(ADMIN_KEY);
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// Export helpers
// ---------------------------------------------------------------------------
function csvCell(value: string | number | boolean): string {
  const s = String(value ?? '').replace(/\r?\n/g, ' ').replace(/"/g, '""');
  return `"${s}"`;
}

export function jobAnswersText(app: Application): string {
  const job = getJob(app.jobId);
  const qs = questionsForJob(job);
  return qs
    .map((q) => `${q.q} → ${app.jobAnswers?.[q.id] ?? ''}`)
    .join(' | ');
}

export function appsToCSV(apps: Application[]): string {
  const headers = [
    'Reference',
    'Submitted',
    'Status',
    'Full Name',
    'Age',
    'Country',
    'Discord',
    'Minecraft IGN',
    'Account Email',
    'Character Name',
    'Gang',
    'Job',
    'Job Category',
    'Job Answers',
    'Experience',
    'Hours / Week',
    'Mic',
    'Backstory',
    'Why Join',
    'Admin Note',
  ];
  const rows = apps.map((a) =>
    [
      a.id,
      new Date(a.createdAt).toISOString(),
      STATUS_LABELS[a.status],
      a.fullName,
      a.age,
      a.country,
      a.discord,
      a.minecraft,
      a.email,
      a.characterName,
      a.gang,
      a.jobTitle || getJob(a.jobId)?.title || '',
      a.jobCategory || getJob(a.jobId)?.category || '',
      jobAnswersText(a),
      a.experience,
      a.hoursPerWeek,
      a.hasMic,
      a.backstory,
      a.whyJoin,
      a.adminNote,
    ]
      .map(csvCell)
      .join(','),
  );
  return '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n');
}

export function ordersToCSV(orders: Order[]): string {
  const headers = ['Reference', 'Placed', 'Status', 'Item', 'Category', 'Price (LKR)', 'Minecraft IGN', 'Discord', 'Account Email', 'Customer Note', 'Admin Note'];
  const rows = orders.map((o) =>
    [
      o.id,
      new Date(o.createdAt).toISOString(),
      ORDER_STATUS_LABELS[o.status],
      o.itemName,
      o.itemCategory,
      o.price,
      o.minecraft,
      o.discord,
      o.email,
      o.note,
      o.adminNote,
    ]
      .map(csvCell)
      .join(','),
  );
  return '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n');
}

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// ---------------------------------------------------------------------------
// Optional Discord webhook forwarding (best-effort)
// ---------------------------------------------------------------------------
async function forwardToWebhook(app: Application) {
  if (!WHITELIST_WEBHOOK_URL) return;
  const clip = (s: string, n = 1000) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  const job = getJob(app.jobId);
  try {
    await fetch(WHITELIST_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'Koombiyo City Whitelist',
        embeds: [
          {
            title: `New Whitelist Application • ${app.id}`,
            color: 0xff2438,
            fields: [
              { name: 'Citizen', value: clip(`${app.fullName} (${app.age}) • ${app.country}`, 200), inline: true },
              { name: 'Contact', value: clip(`Discord: ${app.discord}\nIGN: ${app.minecraft} (Java)`, 200), inline: true },
              { name: 'Character', value: clip(`${app.characterName}\nGang: ${app.gang} • Job: ${app.jobTitle || job?.title || '—'} (${app.jobCategory || job?.category || '—'})`, 300) },
              { name: 'Job application', value: clip(jobAnswersText(app) || '—') },
              { name: 'Backstory', value: clip(app.backstory || '—') },
              { name: 'Why join', value: clip(app.whyJoin || '—') },
            ],
            footer: { text: 'Koombiyo City Roleplay • Whitelist' },
            timestamp: new Date(app.createdAt).toISOString(),
          },
        ],
      }),
    });
  } catch {
    // Webhook is best-effort; the application is already saved.
  }
}

async function forwardOrderToWebhook(order: Order) {
  if (!WHITELIST_WEBHOOK_URL) return;
  try {
    await fetch(WHITELIST_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'Koombiyo City Store',
        embeds: [
          {
            title: `New Store Order • ${order.id}`,
            color: 0xffc94a,
            fields: [
              { name: 'Item', value: `${order.itemName} — Rs. ${order.price.toLocaleString('en-US')}`, inline: true },
              { name: 'Customer', value: `IGN: ${order.minecraft}\nDiscord: ${order.discord}`, inline: true },
              { name: 'Note', value: order.note || '—' },
            ],
            footer: { text: 'Koombiyo City Roleplay • Store' },
            timestamp: new Date(order.createdAt).toISOString(),
          },
        ],
      }),
    });
  } catch {
    // best-effort
  }
}
