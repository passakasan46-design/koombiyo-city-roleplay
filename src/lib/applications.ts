import { WHITELIST_WEBHOOK_URL } from '../config';

export type AppStatus = 'pending' | 'review' | 'accepted' | 'rejected';

export interface AppForm {
  fullName: string;
  age: string;
  country: string;
  discord: string;
  minecraft: string;
  edition: 'Java' | 'Bedrock';
  archetype: string;
  characterName: string;
  gang: string;
  dreamJob: string;
  backstory: string;
  experience: string;
  hoursPerWeek: string;
  hasMic: string;
  whyJoin: string;
  rulesAgreed: boolean;
  originalAgreed: boolean;
}

export interface Application extends AppForm {
  id: string;
  createdAt: number;
  updatedAt: number;
  status: AppStatus;
  adminNote: string;
  sample?: boolean;
}

export const STATUS_LABELS: Record<AppStatus, string> = {
  pending: 'Pending',
  review: 'In Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
};

export const HOURS_OPTIONS = ['Under 5 hours', '5 – 10 hours', '10 – 20 hours', '20+ hours'];

export const EMPTY_FORM: AppForm = {
  fullName: '',
  age: '',
  country: '',
  discord: '',
  minecraft: '',
  edition: 'Java',
  archetype: '',
  characterName: '',
  gang: '',
  dreamJob: '',
  backstory: '',
  experience: '',
  hoursPerWeek: '',
  hasMic: '',
  whyJoin: '',
  rulesAgreed: false,
  originalAgreed: false,
};

const APPS_KEY = 'kc_whitelist_apps_v1';
const DRAFT_KEY = 'kc_whitelist_draft_v1';
const REFS_KEY = 'kc_my_refs_v1';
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

export function makeRef(existing: Application[] = []): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const taken = new Set(existing.map((a) => a.id));
  for (let attempt = 0; attempt < 20; attempt++) {
    let ref = 'KC-';
    const bytes = new Uint8Array(6);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    for (let i = 0; i < bytes.length; i++) ref += alphabet[bytes[i] % alphabet.length];
    if (!taken.has(ref)) return ref;
  }
  return `KC-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

function sampleApps(now: number): Application[] {
  const hour = 3600_000;
  const day = 24 * hour;
  const base = (over: Partial<Application>): Application => ({
    ...EMPTY_FORM,
    ...over,
    adminNote: '',
    rulesAgreed: true,
    originalAgreed: true,
    updatedAt: over.createdAt ?? now,
  } as Application);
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
      edition: 'Java',
      archetype: 'Hustler',
      characterName: 'Kavi “Taxi” Silva',
      gang: 'Independent / Undecided',
      dreamJob: 'Taxi Driver',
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
      edition: 'Java',
      archetype: 'Gang Member',
      characterName: 'Rylan “Echo” Fernando',
      gang: 'Dehiwala Wolves',
      dreamJob: 'Street Hustler',
      backstory:
        'Rylan came up fixing bikes in a Dehiwala garage and learned that loyalty is the only currency that never devalues. He runs small jobs for the Wolves and is trying to earn a seat at the table without getting anyone hurt.',
      experience: 'Veteran',
      hoursPerWeek: '20+ hours',
      hasMic: 'Yes, always',
      whyJoin:
        'The gang and turf systems look like the closest thing to GTA Online roleplay in Minecraft. I want to help grow the Dehiwala Wolves as a serious, story-driven crew.',
      adminNote: 'Strong backstory. Double-check hours and gang fit on Saturday.',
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
      edition: 'Bedrock',
      archetype: 'Law Enforcement',
      characterName: 'Ofc. Ruwan Bandara',
      gang: 'Independent / Undecided',
      dreamJob: 'Police Officer',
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
      edition: 'Java',
      archetype: 'Gang Member',
      characterName: 'Shadow',
      gang: 'Harbor Mafia',
      dreamJob: 'Gun Runner',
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

function normalizeApp(raw: Partial<Application>): Application {
  return {
    ...EMPTY_FORM,
    ...raw,
    id: String(raw.id ?? 'KC-UNKNOWN'),
    createdAt: Number(raw.createdAt ?? Date.now()),
    updatedAt: Number(raw.updatedAt ?? raw.createdAt ?? Date.now()),
    status: (raw.status as AppStatus) ?? 'pending',
    adminNote: String(raw.adminNote ?? ''),
    rulesAgreed: Boolean(raw.rulesAgreed),
    originalAgreed: Boolean(raw.originalAgreed),
    edition: raw.edition === 'Bedrock' ? 'Bedrock' : 'Java',
  };
}

export function loadApps(): Application[] {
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

export function saveApps(apps: Application[]) {
  writeRaw(APPS_KEY, JSON.stringify(apps));
}

export function createApplication(form: AppForm): Application {
  const apps = loadApps();
  const now = Date.now();
  const app: Application = {
    ...form,
    fullName: form.fullName.trim(),
    discord: form.discord.trim(),
    minecraft: form.minecraft.trim(),
    characterName: form.characterName.trim(),
    backstory: form.backstory.trim(),
    whyJoin: form.whyJoin.trim(),
    id: makeRef(apps),
    createdAt: now,
    updatedAt: now,
    status: 'pending',
    adminNote: '',
  };
  saveApps([app, ...apps]);
  addMyRef(app.id);
  void forwardToWebhook(app);
  return app;
}

export function updateApplication(id: string, patch: Partial<Application>): Application | null {
  const apps = loadApps();
  let updated: Application | null = null;
  const next = apps.map((a) => {
    if (a.id !== id) return a;
    updated = { ...a, ...patch, id: a.id, updatedAt: Date.now() };
    return updated;
  });
  if (updated) saveApps(next);
  return updated;
}

export function deleteApplication(id: string) {
  const apps = loadApps().filter((a) => a.id !== id);
  saveApps(apps);
  removeMyRef(id);
}

export function resetDemoData(): Application[] {
  const seeded = sampleApps(Date.now());
  saveApps(seeded);
  return seeded;
}

export function findApplication(ref: string): Application | null {
  const key = ref.trim().toUpperCase();
  if (!key) return null;
  return loadApps().find((a) => a.id.toUpperCase() === key) ?? null;
}

export function getMyRefs(): string[] {
  const raw = readRaw(REFS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    // ignore
  }
  return [];
}

function addMyRef(id: string) {
  const refs = getMyRefs().filter((r) => r !== id);
  refs.unshift(id);
  writeRaw(REFS_KEY, JSON.stringify(refs.slice(0, 8)));
}

function removeMyRef(id: string) {
  writeRaw(REFS_KEY, JSON.stringify(getMyRefs().filter((r) => r !== id)));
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
    return {
      form: { ...EMPTY_FORM, ...parsed.form },
      step: Math.min(3, Math.max(0, Number(parsed.step) || 0)),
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
  return (Object.keys(EMPTY_FORM) as (keyof AppForm)[]).some((k) => form[k] !== EMPTY_FORM[k]);
}

// ---------------------------------------------------------------------------
// Admin session (demo only — client-side gate, not real security)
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
    'Edition',
    'Archetype',
    'Character Name',
    'Gang',
    'Dream Job',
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
      a.edition,
      a.archetype,
      a.characterName,
      a.gang,
      a.dreamJob,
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

async function forwardToWebhook(app: Application) {
  if (!WHITELIST_WEBHOOK_URL) return;
  const clip = (s: string, n = 1000) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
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
              { name: 'Contact', value: clip(`Discord: ${app.discord}\nIGN: ${app.minecraft} (${app.edition})`, 200), inline: true },
              { name: 'Character', value: clip(`${app.characterName} — ${app.archetype}\nGang: ${app.gang} • Dream job: ${app.dreamJob}`, 300) },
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
    // Webhook is best-effort; the application is already saved locally.
  }
}
