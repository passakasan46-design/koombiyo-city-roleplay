import { getFirebase, type CloudUser } from './firebase';
import { getJob, EMPTY_FORM, EMPTY_ORDER, type AppForm, type Application, type Order, type OrderForm } from './types';
import { makeRef } from './applications';

type Raw = Record<string, unknown>;

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function toApp(id: string, data: Raw): Application {
  const jobId = str(data.jobId);
  const job = getJob(jobId);
  const answersRaw = (data.jobAnswers && typeof data.jobAnswers === 'object' ? data.jobAnswers : {}) as Record<string, unknown>;
  const jobAnswers: Record<string, string> = {};
  for (const [k, v] of Object.entries(answersRaw)) jobAnswers[k] = String(v ?? '');
  return {
    ...EMPTY_FORM,
    id,
    createdAt: num(data.createdAt),
    updatedAt: num(data.updatedAt, num(data.createdAt)),
    status: (str(data.status, 'pending') as Application['status']) || 'pending',
    adminNote: str(data.adminNote),
    fullName: str(data.fullName),
    age: str(data.age),
    country: str(data.country),
    discord: str(data.discord),
    minecraft: str(data.minecraft),
    characterName: str(data.characterName),
    gang: str(data.gang),
    jobId,
    jobAnswers,
    jobTitle: str(data.jobTitle, job?.title ?? ''),
    jobCategory: str(data.jobCategory, job?.category ?? ''),
    backstory: str(data.backstory),
    experience: str(data.experience),
    hoursPerWeek: str(data.hoursPerWeek),
    hasMic: str(data.hasMic),
    whyJoin: str(data.whyJoin),
    rulesAgreed: Boolean(data.rulesAgreed),
    originalAgreed: Boolean(data.originalAgreed),
    uid: str(data.uid),
    email: str(data.email),
  };
}

function toOrder(id: string, data: Raw): Order {
  return {
    ...EMPTY_ORDER,
    id,
    createdAt: num(data.createdAt),
    updatedAt: num(data.updatedAt, num(data.createdAt)),
    status: (str(data.status, 'pending') as Order['status']) || 'pending',
    adminNote: str(data.adminNote),
    itemId: str(data.itemId),
    itemName: str(data.itemName),
    itemCategory: str(data.itemCategory),
    price: num(data.price),
    minecraft: str(data.minecraft),
    discord: str(data.discord),
    note: str(data.note),
    uid: str(data.uid),
    email: str(data.email),
  };
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
export async function cloudSubscribeApps(cb: (apps: Application[]) => void, onError?: (message: string) => void): Promise<() => void> {
  const { db, dbMod } = await getFirebase();
  const q = dbMod.query(dbMod.collection(db, 'applications'), dbMod.orderBy('createdAt', 'desc'), dbMod.limit(500));
  return dbMod.onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => toApp(d.id, d.data() as Raw))),
    (err) => onError?.(err.message),
  );
}

export async function cloudSubmitApp(form: AppForm, user: CloudUser): Promise<Application> {
  const { db, dbMod } = await getFirebase();
  const now = Date.now();
  const job = getJob(form.jobId);
  const id = makeRef('KC');
  const cleanAnswers: Record<string, string> = {};
  for (const [k, v] of Object.entries(form.jobAnswers)) cleanAnswers[k] = String(v ?? '').trim();
  const app: Application = {
    ...form,
    fullName: form.fullName.trim(),
    discord: form.discord.trim(),
    minecraft: form.minecraft.trim(),
    characterName: form.characterName.trim(),
    backstory: form.backstory.trim(),
    whyJoin: form.whyJoin.trim(),
    jobAnswers: cleanAnswers,
    jobTitle: job?.title ?? '',
    jobCategory: job?.category ?? '',
    id,
    createdAt: now,
    updatedAt: now,
    status: 'pending',
    adminNote: '',
    uid: user.uid,
    email: user.email,
  };
  await dbMod.setDoc(dbMod.doc(db, 'applications', id), { ...app });
  return app;
}

export async function cloudUpdateApp(id: string, patch: Partial<Application>): Promise<void> {
  const { db, dbMod } = await getFirebase();
  await dbMod.updateDoc(dbMod.doc(db, 'applications', id), { ...patch, updatedAt: Date.now() });
}

export async function cloudDeleteApp(id: string): Promise<void> {
  const { db, dbMod } = await getFirebase();
  await dbMod.deleteDoc(dbMod.doc(db, 'applications', id));
}

export async function cloudTrackApp(ref: string): Promise<Application | null> {
  const key = ref.trim().toUpperCase();
  if (!key) return null;
  const { db, dbMod } = await getFirebase();
  const snap = await dbMod.getDoc(dbMod.doc(db, 'applications', key));
  if (!snap.exists()) return null;
  return toApp(snap.id, snap.data() as Raw);
}

export async function cloudMyApps(uid: string): Promise<Application[]> {
  const { db, dbMod } = await getFirebase();
  const q = dbMod.query(dbMod.collection(db, 'applications'), dbMod.where('uid', '==', uid));
  const snap = await dbMod.getDocs(q);
  return snap.docs.map((d) => toApp(d.id, d.data() as Raw)).sort((a, b) => b.createdAt - a.createdAt);
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------
export async function cloudSubscribeOrders(cb: (orders: Order[]) => void, onError?: (message: string) => void): Promise<() => void> {
  const { db, dbMod } = await getFirebase();
  const q = dbMod.query(dbMod.collection(db, 'orders'), dbMod.orderBy('createdAt', 'desc'), dbMod.limit(500));
  return dbMod.onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => toOrder(d.id, d.data() as Raw))),
    (err) => onError?.(err.message),
  );
}

export async function cloudSubmitOrder(form: OrderForm, user: CloudUser): Promise<Order> {
  const { db, dbMod } = await getFirebase();
  const now = Date.now();
  const id = makeRef('ORD');
  const order: Order = {
    ...form,
    minecraft: form.minecraft.trim(),
    discord: form.discord.trim(),
    note: form.note.trim(),
    id,
    createdAt: now,
    updatedAt: now,
    status: 'pending',
    adminNote: '',
    uid: user.uid,
    email: user.email,
  };
  await dbMod.setDoc(dbMod.doc(db, 'orders', id), { ...order });
  return order;
}

export async function cloudUpdateOrder(id: string, patch: Partial<Order>): Promise<void> {
  const { db, dbMod } = await getFirebase();
  await dbMod.updateDoc(dbMod.doc(db, 'orders', id), { ...patch, updatedAt: Date.now() });
}

export async function cloudDeleteOrder(id: string): Promise<void> {
  const { db, dbMod } = await getFirebase();
  await dbMod.deleteDoc(dbMod.doc(db, 'orders', id));
}

export async function cloudTrackOrder(ref: string): Promise<Order | null> {
  const key = ref.trim().toUpperCase();
  if (!key) return null;
  const { db, dbMod } = await getFirebase();
  const snap = await dbMod.getDoc(dbMod.doc(db, 'orders', key));
  if (!snap.exists()) return null;
  return toOrder(snap.id, snap.data() as Raw);
}

export async function cloudMyOrders(uid: string): Promise<Order[]> {
  const { db, dbMod } = await getFirebase();
  const q = dbMod.query(dbMod.collection(db, 'orders'), dbMod.where('uid', '==', uid));
  const snap = await dbMod.getDocs(q);
  return snap.docs.map((d) => toOrder(d.id, d.data() as Raw)).sort((a, b) => b.createdAt - a.createdAt);
}
