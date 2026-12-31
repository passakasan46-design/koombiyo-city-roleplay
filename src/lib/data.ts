import { CLOUD, type CloudUser } from './firebase';
import * as cloud from './cloud';
import * as local from './applications';
import { getMyOrderRefs } from './applications';
import type { AppForm, Application, Order, OrderForm } from './types';

export const DATA_MODE: 'cloud' | 'local' = CLOUD ? 'cloud' : 'local';
export const IS_CLOUD = CLOUD;

function errText(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e);
  if (/permission|insufficient/i.test(m)) return 'Permission denied — check your staff access.';
  if (/network|offline|unavailable|Failed to fetch/i.test(m)) return 'Network problem — check your connection and try again.';
  return m;
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
export function subscribeApplications(cb: (apps: Application[]) => void, onError?: (message: string) => void): () => void {
  if (CLOUD) {
    let unsub: (() => void) | null = null;
    let dead = false;
    cloud
      .cloudSubscribeApps(cb, onError)
      .then((u) => {
        if (dead) u();
        else unsub = u;
      })
      .catch((e) => onError?.(errText(e)));
    return () => {
      dead = true;
      unsub?.();
    };
  }
  cb(local.localLoadApps());
  const onStorage = (e: StorageEvent) => {
    if (e.key === 'kc_whitelist_apps_v1' || e.key === null) cb(local.localLoadApps());
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

export async function submitApplication(form: AppForm, user: CloudUser | null): Promise<Application> {
  if (CLOUD) {
    if (!user) throw new Error('Please sign in with Google before submitting.');
    return cloud.cloudSubmitApp(form, user);
  }
  return local.localCreateApp(form);
}

export async function updateApplication(id: string, patch: Partial<Application>): Promise<void> {
  if (CLOUD) await cloud.cloudUpdateApp(id, patch);
  else local.localUpdateApp(id, patch);
}

export async function deleteApplication(id: string): Promise<void> {
  if (CLOUD) await cloud.cloudDeleteApp(id);
  else local.localDeleteApp(id);
}

export function resetDemoData(): Application[] {
  return local.localResetApps();
}

/** Local-mode only: re-read applications from this browser after a mutation (cloud mode stays live via snapshots). */
export function localSnapshotApps(): Application[] | null {
  return CLOUD ? null : local.localLoadApps();
}

export async function findApplication(ref: string): Promise<Application | null> {
  if (CLOUD) return cloud.cloudTrackApp(ref);
  return local.localFindApp(ref);
}

export async function myApplications(user: CloudUser | null): Promise<Application[]> {
  if (CLOUD) {
    if (!user) return [];
    return cloud.cloudMyApps(user.uid);
  }
  const refs = local.getMyRefs();
  const apps = local.localLoadApps();
  return refs.map((r) => apps.find((a) => a.id === r)).filter((a): a is Application => Boolean(a));
}

// ---------------------------------------------------------------------------
// Store orders
// ---------------------------------------------------------------------------
export function subscribeOrders(cb: (orders: Order[]) => void, onError?: (message: string) => void): () => void {
  if (CLOUD) {
    let unsub: (() => void) | null = null;
    let dead = false;
    cloud
      .cloudSubscribeOrders(cb, onError)
      .then((u) => {
        if (dead) u();
        else unsub = u;
      })
      .catch((e) => onError?.(errText(e)));
    return () => {
      dead = true;
      unsub?.();
    };
  }
  cb(local.localLoadOrders());
  const onStorage = (e: StorageEvent) => {
    if (e.key === 'kc_store_orders_v1' || e.key === null) cb(local.localLoadOrders());
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

export async function submitOrder(form: OrderForm, user: CloudUser | null): Promise<Order> {
  if (CLOUD) {
    if (!user) throw new Error('Please sign in with Google before ordering.');
    return cloud.cloudSubmitOrder(form, user);
  }
  return local.localCreateOrder(form);
}

export async function updateOrder(id: string, patch: Partial<Order>): Promise<void> {
  if (CLOUD) await cloud.cloudUpdateOrder(id, patch);
  else local.localUpdateOrder(id, patch);
}

export async function deleteOrder(id: string): Promise<void> {
  if (CLOUD) await cloud.cloudDeleteOrder(id);
  else local.localDeleteOrder(id);
}

export function resetDemoOrders(): Order[] {
  return local.localResetOrders();
}

/** Local-mode only: re-read orders from this browser after a mutation (cloud mode stays live via snapshots). */
export function localSnapshotOrders(): Order[] | null {
  return CLOUD ? null : local.localLoadOrders();
}

export async function findOrder(ref: string): Promise<Order | null> {
  if (CLOUD) return cloud.cloudTrackOrder(ref);
  return local.localLoadOrders().find((o) => o.id.toUpperCase() === ref.trim().toUpperCase()) ?? null;
}

export async function myOrders(user: CloudUser | null): Promise<Order[]> {
  if (CLOUD) {
    if (!user) return [];
    return cloud.cloudMyOrders(user.uid);
  }
  const refs = getMyOrderRefs();
  const orders = local.localLoadOrders();
  return refs.map((r) => orders.find((o) => o.id === r)).filter((o): o is Order => Boolean(o));
}
