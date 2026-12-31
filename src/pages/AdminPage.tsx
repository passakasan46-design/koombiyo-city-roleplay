import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertTriangle,
  Banknote,
  Check,
  CheckCheck,
  Clock3,
  Download,
  ExternalLink,
  Eye,
  FileJson,
  FileSpreadsheet,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { ADMIN, asset, SERVER } from '../config';
import {
  appsToCSV,
  downloadFile,
  getJob,
  isAdminAuthed,
  ordersToCSV,
  questionsForJob,
  setAdminAuthed,
  STATUS_LABELS,
  type AppStatus,
  type Application,
  type Order,
  type OrderStatus,
} from '../lib/applications';
import { ORDER_FLOW, ORDER_STATUS_LABELS } from '../lib/types';
import {
  deleteApplication,
  deleteOrder,
  IS_CLOUD,
  localSnapshotApps,
  localSnapshotOrders,
  resetDemoData,
  resetDemoOrders,
  subscribeApplications,
  subscribeOrders,
  updateApplication,
  updateOrder,
} from '../lib/data';
import { formatLKR } from '../data/store';
import { useAuth } from '../lib/auth';
import { useBodyLock } from '../lib/hooks';
import { toast } from '../lib/toast';
import { GoogleButton } from '../components/GoogleButton';
import { PixelButton } from '../components/PixelButton';

const STATUS_FLOW: AppStatus[] = ['pending', 'review', 'accepted', 'rejected'];

const STATUS_ICON: Record<AppStatus, ReactNode> = {
  pending: <Clock3 size={14} aria-hidden="true" />,
  review: <Eye size={14} aria-hidden="true" />,
  accepted: <Check size={15} aria-hidden="true" />,
  rejected: <X size={15} aria-hidden="true" />,
};

const ORDER_ICON: Record<OrderStatus, ReactNode> = {
  pending: <Clock3 size={14} aria-hidden="true" />,
  paid: <Banknote size={14} aria-hidden="true" />,
  delivered: <CheckCheck size={15} aria-hidden="true" />,
  cancelled: <X size={15} aria-hidden="true" />,
};

const FILTERS: { key: 'all' | AppStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'review', label: 'In Review' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Rejected' },
];

const ORDER_FILTERS: { key: 'all' | OrderStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'paid', label: 'Paid' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

function fmtDateTime(ts: number) {
  return new Date(ts).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function errText(e: unknown, fallback: string) {
  return e instanceof Error && e.message ? e.message : fallback;
}

export function AdminPage() {
  const { cloud, ready, user, isAdmin, busy, signIn, signOut } = useAuth();

  const [authed, setAuthed] = useState<boolean>(() => isAdminAuthed());
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const allowed = cloud ? ready && !!user && isAdmin : authed;

  const [apps, setApps] = useState<Application[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [tab, setTab] = useState<'apps' | 'orders'>('apps');

  const [statusFilter, setStatusFilter] = useState<'all' | AppStatus>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'name'>('newest');

  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [orderQuery, setOrderQuery] = useState('');

  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderNoteDraft, setOrderNoteDraft] = useState('');
  const [confirmOrderDelete, setConfirmOrderDelete] = useState(false);

  const [resetArmed, setResetArmed] = useState(false);

  const selectedApp = apps.find((a) => a.id === selectedAppId) ?? null;
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;
  useBodyLock(!!selectedApp || !!selectedOrder);

  // Live data: Firestore snapshots in cloud mode, localStorage (+ cross-tab sync) in demo mode.
  useEffect(() => {
    if (!allowed) return;
    let alive = true;
    setLoading(true);
    setLoadError(null);
    const onErr = (msg: string) => {
      if (!alive) return;
      setLoadError(msg);
      setLoading(false);
    };
    const unsubApps = subscribeApplications((list) => {
      if (!alive) return;
      setApps(list);
      setLoading(false);
    }, onErr);
    const unsubOrders = subscribeOrders((list) => {
      if (!alive) return;
      setOrders(list);
    }, onErr);
    return () => {
      alive = false;
      unsubApps();
      unsubOrders();
    };
  }, [allowed]);

  useEffect(() => {
    if (!allowed) {
      setSelectedAppId(null);
      setSelectedOrderId(null);
    }
  }, [allowed]);

  useEffect(() => {
    if (!selectedApp && !selectedOrder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selectedOrder) {
        if (confirmOrderDelete) setConfirmOrderDelete(false);
        else setSelectedOrderId(null);
      } else if (confirmDelete) {
        setConfirmDelete(false);
      } else {
        setSelectedAppId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedApp, selectedOrder, confirmDelete, confirmOrderDelete]);

  const refreshLocal = () => {
    const a = localSnapshotApps();
    if (a) setApps(a);
    const o = localSnapshotOrders();
    if (o) setOrders(o);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === ADMIN.passcode) {
      setAdminAuthed(true);
      setAuthed(true);
      setAuthError(null);
      setPasscode('');
      toast('Welcome back, staff.', 'success');
    } else {
      setAuthError('Wrong passcode. Try again.');
      setShakeKey((k) => k + 1);
      setPasscode('');
      toast('Access denied.', 'error');
    }
  };

  const handleLock = () => {
    setAdminAuthed(false);
    setAuthed(false);
    setSelectedAppId(null);
    setSelectedOrderId(null);
    toast('Console locked.', 'info');
  };

  const handleSignOut = () => {
    setSelectedAppId(null);
    setSelectedOrderId(null);
    void signOut();
  };

  const counts = useMemo(() => {
    const c: Record<'all' | AppStatus, number> = { all: apps.length, pending: 0, review: 0, accepted: 0, rejected: 0 };
    for (const a of apps) c[a.status] += 1;
    return c;
  }, [apps]);

  const orderCounts = useMemo(() => {
    const c: Record<'all' | OrderStatus, number> = { all: orders.length, pending: 0, paid: 0, delivered: 0, cancelled: 0 };
    for (const o of orders) c[o.status] += 1;
    return c;
  }, [orders]);

  const visibleApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = apps.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return [a.id, a.fullName, a.minecraft, a.discord, a.characterName, a.gang, a.jobTitle, a.jobCategory, a.country, a.email].some(
        (v) => (v || '').toLowerCase().includes(q),
      );
    });
    const sorted = [...list];
    if (sort === 'newest') sorted.sort((a, b) => b.createdAt - a.createdAt);
    else if (sort === 'oldest') sorted.sort((a, b) => a.createdAt - b.createdAt);
    else sorted.sort((a, b) => a.characterName.localeCompare(b.characterName));
    return sorted;
  }, [apps, statusFilter, query, sort]);

  const visibleOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders
      .filter((o) => {
        if (orderFilter !== 'all' && o.status !== orderFilter) return false;
        if (!q) return true;
        return [o.id, o.itemName, o.itemCategory, o.minecraft, o.discord, o.email, o.note].some((v) =>
          (v || '').toLowerCase().includes(q),
        );
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [orders, orderFilter, orderQuery]);

  // -------------------------------------------------------------------------
  // Application actions
  // -------------------------------------------------------------------------
  const openApp = (app: Application) => {
    setSelectedOrderId(null);
    setSelectedAppId(app.id);
    setNoteDraft(app.adminNote);
    setConfirmDelete(false);
  };

  const closeAppModal = () => {
    setSelectedAppId(null);
    setConfirmDelete(false);
  };

  const changeAppStatus = async (status: AppStatus) => {
    if (!selectedApp || selectedApp.status === status) return;
    const id = selectedApp.id;
    try {
      await updateApplication(id, { status });
      refreshLocal();
      toast(
        `${id} marked ${STATUS_LABELS[status]}.`,
        status === 'accepted' ? 'success' : status === 'rejected' ? 'error' : 'info',
      );
    } catch (err) {
      toast(errText(err, 'Could not update the status.'), 'error');
    }
  };

  const saveNote = async () => {
    if (!selectedApp) return;
    const clean = noteDraft.trim();
    try {
      await updateApplication(selectedApp.id, { adminNote: clean });
      setNoteDraft(clean);
      refreshLocal();
      toast('Staff note saved.', 'success');
    } catch (err) {
      toast(errText(err, 'Could not save the note.'), 'error');
    }
  };

  const handleDeleteApp = async () => {
    if (!selectedApp || deleting) return;
    const id = selectedApp.id;
    setDeleting(true);
    try {
      await deleteApplication(id);
      refreshLocal();
      closeAppModal();
      toast(`${id} deleted.`, 'info');
    } catch (err) {
      toast(errText(err, 'Could not delete the application.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  // -------------------------------------------------------------------------
  // Order actions
  // -------------------------------------------------------------------------
  const openOrder = (order: Order) => {
    setSelectedAppId(null);
    setSelectedOrderId(order.id);
    setOrderNoteDraft(order.adminNote);
    setConfirmOrderDelete(false);
  };

  const closeOrderModal = () => {
    setSelectedOrderId(null);
    setConfirmOrderDelete(false);
  };

  const changeOrderStatus = async (status: OrderStatus) => {
    if (!selectedOrder || selectedOrder.status === status) return;
    const id = selectedOrder.id;
    try {
      await updateOrder(id, { status });
      refreshLocal();
      const tone: 'success' | 'error' | 'info' = status === 'delivered' || status === 'paid' ? 'success' : status === 'cancelled' ? 'error' : 'info';
      toast(`${id} marked ${ORDER_STATUS_LABELS[status]}.`, tone);
    } catch (err) {
      toast(errText(err, 'Could not update the order.'), 'error');
    }
  };

  const saveOrderNote = async () => {
    if (!selectedOrder) return;
    const clean = orderNoteDraft.trim();
    try {
      await updateOrder(selectedOrder.id, { adminNote: clean });
      setOrderNoteDraft(clean);
      refreshLocal();
      toast('Staff note saved.', 'success');
    } catch (err) {
      toast(errText(err, 'Could not save the note.'), 'error');
    }
  };

  const handleDeleteOrder = async () => {
    if (!selectedOrder || deleting) return;
    const id = selectedOrder.id;
    setDeleting(true);
    try {
      await deleteOrder(id);
      refreshLocal();
      closeOrderModal();
      toast(`${id} deleted.`, 'info');
    } catch (err) {
      toast(errText(err, 'Could not delete the order.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  // -------------------------------------------------------------------------
  // Export / demo reset
  // -------------------------------------------------------------------------
  const stamp = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const exportCSV = () => {
    if (!apps.length) {
      toast('Nothing to export yet.', 'error');
      return;
    }
    downloadFile(`koombiyo-whitelist-${stamp()}.csv`, appsToCSV(apps), 'text/csv;charset=utf-8');
    toast(`Exported ${apps.length} application${apps.length === 1 ? '' : 's'} to CSV.`, 'success');
  };

  const exportJSON = () => {
    if (!apps.length) {
      toast('Nothing to export yet.', 'error');
      return;
    }
    downloadFile(
      `koombiyo-whitelist-${stamp()}.json`,
      JSON.stringify({ server: SERVER.name, exportedAt: new Date().toISOString(), count: apps.length, applications: apps }, null, 2),
      'application/json',
    );
    toast(`Exported ${apps.length} application${apps.length === 1 ? '' : 's'} to JSON.`, 'success');
  };

  const exportOrdersCSV = () => {
    if (!orders.length) {
      toast('Nothing to export yet.', 'error');
      return;
    }
    downloadFile(`koombiyo-orders-${stamp()}.csv`, ordersToCSV(orders), 'text/csv;charset=utf-8');
    toast(`Exported ${orders.length} order${orders.length === 1 ? '' : 's'} to CSV.`, 'success');
  };

  const handleReset = () => {
    if (!resetArmed) {
      setResetArmed(true);
      window.setTimeout(() => setResetArmed(false), 3500);
      return;
    }
    resetDemoData();
    resetDemoOrders();
    refreshLocal();
    setResetArmed(false);
    closeAppModal();
    closeOrderModal();
    toast('Demo data reset to sample applications and orders.', 'success');
  };

  // -------------------------------------------------------------------------
  // Gate
  // -------------------------------------------------------------------------
  if (!allowed) {
    const waiting = cloud && !ready;
    const wrongAccount = cloud && ready && !!user && !isAdmin;
    return (
      <div className="admin admin--gate">
        <div className="admin-gate__grid" aria-hidden="true" />
        <div className="admin-gate">
          <a href="#home" className="admin-gate__brand">
            <img src={asset('logo.png')} alt="" width={56} height={56} />
            <span>
              <b>KOOMBIYO CITY</b>
              <i>STAFF CONSOLE</i>
            </span>
          </a>

          {cloud ? (
            <div className="admin-gate__card">
              <div className="admin-gate__lock">
                <Lock size={26} aria-hidden="true" />
              </div>
              <p className="pixel-tag">RESTRICTED AREA</p>
              <h1>
                STAFF <span className="txt-red">CONSOLE</span>
              </h1>
              {waiting ? (
                <p className="admin-gate__lead">
                  <Loader2 size={16} className="spin" aria-hidden="true" /> &nbsp;Checking your session…
                </p>
              ) : wrongAccount ? (
                <>
                  <p className="admin-gate__lead">
                    You are signed in as <b>{user?.email}</b>, but this Google account is not on the Koombiyo City
                    staff list.
                  </p>
                  <div className="admin-gate__cloud">
                    <button type="button" className="admin-act" onClick={handleSignOut}>
                      <LogOut size={15} aria-hidden="true" /> Sign out &amp; use another account
                    </button>
                  </div>
                  <p className="admin-gate__hint">
                    Only staff accounts listed as admins can open the console. If a developer recently added your
                    email, sign out and sign in again.
                  </p>
                </>
              ) : (
                <>
                  <p className="admin-gate__lead">
                    Staff only. Sign in with your authorised Google account to review whitelist applications and store
                    orders.
                  </p>
                  <div className="admin-gate__cloud">
                    <GoogleButton size="lg" onClick={() => void signIn()} busy={busy}>
                      Sign in with Google
                    </GoogleButton>
                  </div>
                  <p className="admin-gate__hint">
                    Access is checked against the staff email allow-list. Players never need to sign in here — use the
                    whitelist or the store.
                  </p>
                </>
              )}
              <a href="#home" className="admin-gate__back">
                ← Back to the city
              </a>
            </div>
          ) : (
            <form className="admin-gate__card" onSubmit={handleLogin} key={shakeKey}>
              <div className="admin-gate__lock">
                <Lock size={26} aria-hidden="true" />
              </div>
              <p className="pixel-tag">RESTRICTED AREA</p>
              <h1>
                STAFF <span className="txt-red">CONSOLE</span>
              </h1>
              <p className="admin-gate__lead">
                Enter the staff passcode to review and manage whitelist applications and store orders.
              </p>

              <label className="field__label" htmlFor="admin-pass">
                Staff passcode
              </label>
              <div className="admin-gate__row">
                <input
                  id="admin-pass"
                  className={`input ${authError ? 'has-error' : ''}`}
                  type="password"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    setAuthError(null);
                  }}
                  placeholder="••••••••"
                  autoComplete="off"
                  autoFocus
                  aria-invalid={!!authError}
                />
                <PixelButton variant="red" icon={false} type="submit">
                  Unlock
                </PixelButton>
              </div>
              {authError && (
                <p className="field__error admin-gate__error" role="alert">
                  <AlertTriangle size={14} aria-hidden="true" /> {authError}
                </p>
              )}

              <p className="admin-gate__hint">
                Local demo mode — applications and orders are stored in this browser only. With the cloud backend
                configured, staff sign in with Google instead of a passcode.
              </p>
              <a href="#home" className="admin-gate__back">
                ← Back to the city
              </a>
            </form>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Console
  // -------------------------------------------------------------------------
  const selJob = selectedApp ? getJob(selectedApp.jobId) : undefined;
  const selQuestions = questionsForJob(selJob);

  return (
    <div className="admin admin--console">
      <header className="admin-top">
        <div className="container admin-top__inner">
          <a href="#home" className="admin-top__brand">
            <img src={asset('logo.png')} alt="" width={44} height={44} />
            <span>
              <b>KOOMBIYO CITY</b>
              <i>STAFF CONSOLE</i>
            </span>
          </a>
          <div className="admin-top__right">
            <span className={`admin-top__chip ${IS_CLOUD ? 'is-live' : ''}`}>
              <span className="live-dot" aria-hidden="true" /> {IS_CLOUD ? 'LIVE — CLOUD DATA' : 'DEMO MODE — LOCAL DATA'}
            </span>
            {IS_CLOUD && user && <span className="admin-top__who">{user.email}</span>}
            <PixelButton href="#home" variant="dark" size="sm" icon={false}>
              <ExternalLink size={14} aria-hidden="true" /> &nbsp;View Site
            </PixelButton>
            {IS_CLOUD ? (
              <button type="button" className="admin-top__lock" onClick={handleSignOut}>
                <LogOut size={15} aria-hidden="true" /> Sign out
              </button>
            ) : (
              <button type="button" className="admin-top__lock" onClick={handleLock}>
                <Lock size={15} aria-hidden="true" /> Lock
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="container">
          <div className="admin-head">
            <div>
              <p className="pixel-tag">{tab === 'apps' ? 'WHITELIST PIPELINE' : 'STORE FULFILMENT'}</p>
              <h1 className="admin-title">
                {tab === 'apps' ? (
                  <>
                    APPLICATION <span className="txt-red">QUEUE</span>
                  </>
                ) : (
                  <>
                    STORE <span className="txt-red">ORDERS</span>
                  </>
                )}
              </h1>
              <p className="admin-sub">
                {tab === 'apps'
                  ? IS_CLOUD
                    ? 'Review citizens, set decisions and keep notes. Every application from every player lands here live.'
                    : 'Review citizens, set decisions and keep notes. Changes save instantly to this browser.'
                  : IS_CLOUD
                    ? 'Track payments and deliver perks. Mark orders as Paid, then Delivered once the perks are on the player’s account.'
                    : 'Track payments and deliver perks. Changes save instantly to this browser.'}
              </p>
            </div>
            <div className="admin-head__actions">
              {tab === 'apps' ? (
                <>
                  <button type="button" className="admin-act" onClick={exportCSV}>
                    <FileSpreadsheet size={15} aria-hidden="true" /> Export CSV
                  </button>
                  <button type="button" className="admin-act" onClick={exportJSON}>
                    <FileJson size={15} aria-hidden="true" /> Export JSON
                  </button>
                </>
              ) : (
                <button type="button" className="admin-act" onClick={exportOrdersCSV}>
                  <FileSpreadsheet size={15} aria-hidden="true" /> Export CSV
                </button>
              )}
              {!IS_CLOUD && (
                <button type="button" className={`admin-act ${resetArmed ? 'is-danger' : ''}`} onClick={handleReset}>
                  {resetArmed ? <AlertTriangle size={15} aria-hidden="true" /> : <RotateCcw size={15} aria-hidden="true" />}{' '}
                  {resetArmed ? 'Click again to confirm reset' : 'Reset demo data'}
                </button>
              )}
            </div>
          </div>

          <div className="aseg" role="tablist" aria-label="Console sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'apps'}
              className={`aseg__btn ${tab === 'apps' ? 'is-active' : ''}`}
              onClick={() => setTab('apps')}
            >
              <Inbox size={15} aria-hidden="true" /> Applications <span>{apps.length}</span>
              {counts.pending > 0 && <em>{counts.pending} pending</em>}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'orders'}
              className={`aseg__btn ${tab === 'orders' ? 'is-active' : ''}`}
              onClick={() => setTab('orders')}
            >
              <ShoppingBag size={15} aria-hidden="true" /> Store Orders <span>{orders.length}</span>
              {orderCounts.pending > 0 && <em>{orderCounts.pending} pending</em>}
            </button>
          </div>

          {loadError && (
            <div className="admin-alert" role="alert">
              <AlertTriangle size={15} aria-hidden="true" /> {loadError}
            </div>
          )}

          {tab === 'apps' ? (
            <>
              <div className="astats">
                {(
                  [
                    { key: 'all', label: 'Total Applications', tone: 'neutral', icon: <Inbox size={18} aria-hidden="true" /> },
                    { key: 'pending', label: 'Pending', tone: 'amber', icon: <Clock3 size={18} aria-hidden="true" /> },
                    { key: 'review', label: 'In Review', tone: 'blue', icon: <Eye size={18} aria-hidden="true" /> },
                    { key: 'accepted', label: 'Accepted', tone: 'green', icon: <Check size={18} aria-hidden="true" /> },
                    { key: 'rejected', label: 'Rejected', tone: 'red', icon: <X size={18} aria-hidden="true" /> },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={`astat astat--${s.tone} ${statusFilter === s.key ? 'is-active' : ''}`}
                    onClick={() => setStatusFilter(s.key)}
                    aria-pressed={statusFilter === s.key}
                  >
                    <span className="astat__icon">{s.icon}</span>
                    <span className="astat__value">{counts[s.key]}</span>
                    <span className="astat__label">{s.label}</span>
                  </button>
                ))}
              </div>

              <div className="atoolbar">
                <div className="atoolbar__search">
                  <Search size={16} aria-hidden="true" />
                  <input
                    type="search"
                    className="input"
                    placeholder="Search name, IGN, Discord, reference, job, gang, email…"
                    aria-label="Search applications"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <div className="atoolbar__tabs" role="group" aria-label="Filter by status">
                  {FILTERS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      className={`atab ${statusFilter === f.key ? 'is-active' : ''}`}
                      aria-pressed={statusFilter === f.key}
                      onClick={() => setStatusFilter(f.key)}
                    >
                      {f.label} <span>{counts[f.key]}</span>
                    </button>
                  ))}
                </div>
                <label className="atoolbar__sort">
                  <span>Sort</span>
                  <select className="input select" value={sort} onChange={(e) => setSort(e.target.value as 'newest' | 'oldest' | 'name')}>
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="name">Character name A–Z</option>
                  </select>
                </label>
              </div>

              <div className="alist">
                <div className="alist__head" aria-hidden="true">
                  <span>Reference</span>
                  <span>Submitted</span>
                  <span>Citizen</span>
                  <span>Character</span>
                  <span>Job / Crew</span>
                  <span>Status</span>
                  <span />
                </div>

                {visibleApps.length === 0 ? (
                  <div className="aempty">
                    {loading ? (
                      <>
                        <Loader2 size={30} className="spin" aria-hidden="true" />
                        <h3>Loading applications…</h3>
                        <p>Connecting to the staff queue.</p>
                      </>
                    ) : (
                      <>
                        <Inbox size={34} aria-hidden="true" />
                        <h3>No applications match.</h3>
                        <p>
                          {apps.length === 0
                            ? IS_CLOUD
                              ? 'The queue is empty. New whitelist applications from any player will appear here automatically.'
                              : 'The queue is empty. Submit one from the whitelist page or reset the demo data.'
                            : 'Try a different search or clear the filters.'}
                        </p>
                        {(query || statusFilter !== 'all') && (
                          <button
                            type="button"
                            className="admin-act"
                            onClick={() => {
                              setQuery('');
                              setStatusFilter('all');
                            }}
                          >
                            Clear filters
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  visibleApps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      className="arow"
                      onClick={() => openApp(app)}
                      aria-label={`Open application ${app.id} from ${app.characterName}`}
                    >
                      <span className="arow__ref">
                        {app.id}
                        {app.sample && <em>SAMPLE</em>}
                      </span>
                      <span className="arow__date">{fmtDateTime(app.createdAt)}</span>
                      <span className="arow__citizen">
                        <b>{app.fullName}</b>
                        <i>
                          {app.minecraft}
                          {app.email ? ` • ${app.email}` : ''}
                        </i>
                      </span>
                      <span className="arow__char">
                        <b>{app.characterName}</b>
                        <i>{app.gang}</i>
                      </span>
                      <span className="arow__crew">
                        <b>{app.jobTitle || getJob(app.jobId)?.title || '—'}</b>
                        <i>{app.jobCategory || getJob(app.jobId)?.category || ''}</i>
                      </span>
                      <span className={`status-badge status-badge--${app.status}`}>{STATUS_LABELS[app.status]}</span>
                      <span className="arow__open">
                        Open <ExternalLink size={13} aria-hidden="true" />
                      </span>
                    </button>
                  ))
                )}
              </div>

              <p className="admin-foot-note">
                <Download size={14} aria-hidden="true" /> Exports include admin notes. {visibleApps.length} of {apps.length}{' '}
                applications shown.
              </p>
            </>
          ) : (
            <>
              <div className="astats astats--orders">
                {(
                  [
                    { key: 'all', label: 'Total Orders', tone: 'neutral', icon: <ShoppingBag size={18} aria-hidden="true" /> },
                    { key: 'pending', label: 'Pending Payment', tone: 'amber', icon: <Clock3 size={18} aria-hidden="true" /> },
                    { key: 'paid', label: 'Paid', tone: 'blue', icon: <Banknote size={18} aria-hidden="true" /> },
                    { key: 'delivered', label: 'Delivered', tone: 'green', icon: <CheckCheck size={18} aria-hidden="true" /> },
                    { key: 'cancelled', label: 'Cancelled', tone: 'red', icon: <X size={18} aria-hidden="true" /> },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={`astat astat--${s.tone} ${orderFilter === s.key ? 'is-active' : ''}`}
                    onClick={() => setOrderFilter(s.key)}
                    aria-pressed={orderFilter === s.key}
                  >
                    <span className="astat__icon">{s.icon}</span>
                    <span className="astat__value">{orderCounts[s.key]}</span>
                    <span className="astat__label">{s.label}</span>
                  </button>
                ))}
              </div>

              <div className="atoolbar">
                <div className="atoolbar__search">
                  <Search size={16} aria-hidden="true" />
                  <input
                    type="search"
                    className="input"
                    placeholder="Search item, IGN, Discord, reference, email…"
                    aria-label="Search orders"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                  />
                </div>
                <div className="atoolbar__tabs" role="group" aria-label="Filter orders by status">
                  {ORDER_FILTERS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      className={`atab ${orderFilter === f.key ? 'is-active' : ''}`}
                      aria-pressed={orderFilter === f.key}
                      onClick={() => setOrderFilter(f.key)}
                    >
                      {f.label} <span>{orderCounts[f.key]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="olist">
                <div className="olist__head" aria-hidden="true">
                  <span>Reference</span>
                  <span>Placed</span>
                  <span>Customer</span>
                  <span>Item</span>
                  <span>Total</span>
                  <span>Status</span>
                  <span />
                </div>

                {visibleOrders.length === 0 ? (
                  <div className="aempty">
                    {loading ? (
                      <>
                        <Loader2 size={30} className="spin" aria-hidden="true" />
                        <h3>Loading orders…</h3>
                        <p>Connecting to the store queue.</p>
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={34} aria-hidden="true" />
                        <h3>No orders match.</h3>
                        <p>
                          {orders.length === 0
                            ? IS_CLOUD
                              ? 'No store orders yet. New orders from the Store page will appear here automatically.'
                              : 'No store orders yet. Place one from the Store page or reset the demo data.'
                            : 'Try a different search or clear the filters.'}
                        </p>
                        {(orderQuery || orderFilter !== 'all') && (
                          <button
                            type="button"
                            className="admin-act"
                            onClick={() => {
                              setOrderQuery('');
                              setOrderFilter('all');
                            }}
                          >
                            Clear filters
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  visibleOrders.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className="orow"
                      onClick={() => openOrder(o)}
                      aria-label={`Open order ${o.id} for ${o.itemName}`}
                    >
                      <span className="arow__ref">
                        {o.id}
                        {o.sample && <em>SAMPLE</em>}
                      </span>
                      <span className="arow__date">{fmtDateTime(o.createdAt)}</span>
                      <span className="arow__citizen">
                        <b>{o.minecraft}</b>
                        <i>
                          {o.discord}
                          {o.email ? ` • ${o.email}` : ''}
                        </i>
                      </span>
                      <span className="arow__char">
                        <b>{o.itemName}</b>
                        <i>{o.itemCategory}</i>
                      </span>
                      <span className="orow__price">{formatLKR(o.price)}</span>
                      <span className={`ostatus ostatus--${o.status}`}>{ORDER_STATUS_LABELS[o.status]}</span>
                      <span className="arow__open">
                        Open <ExternalLink size={13} aria-hidden="true" />
                      </span>
                    </button>
                  ))
                )}
              </div>

              <p className="admin-foot-note">
                <Download size={14} aria-hidden="true" /> Exports include admin notes. {visibleOrders.length} of {orders.length}{' '}
                orders shown.
              </p>
            </>
          )}
        </div>
      </main>

      {selectedApp && (
        <div
          className="amodal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="amodal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeAppModal();
          }}
        >
          <div className="amodal__card">
            <header className="amodal__head">
              <div>
                <span className="pixel-tag">{selectedApp.sample ? 'SAMPLE APPLICATION' : 'WHITELIST APPLICATION'}</span>
                <h2 id="amodal-title">
                  {selectedApp.characterName} <span>— {selectedApp.fullName}</span>
                </h2>
                <p className="amodal__id">
                  {selectedApp.id} • Submitted {fmtDateTime(selectedApp.createdAt)}
                </p>
              </div>
              <div className="amodal__head-right">
                <span className={`status-badge status-badge--${selectedApp.status}`}>{STATUS_LABELS[selectedApp.status]}</span>
                <button type="button" className="amodal__close" onClick={closeAppModal} aria-label="Close application">
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className="amodal__body">
              <div className="amodal__status">
                <span className="amodal__label">Set status</span>
                <div className="amodal__status-btns" role="group" aria-label="Set application status">
                  {STATUS_FLOW.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`astatus-btn astatus-btn--${s} ${selectedApp.status === s ? 'is-active' : ''}`}
                      aria-pressed={selectedApp.status === s}
                      onClick={() => void changeAppStatus(s)}
                    >
                      {STATUS_ICON[s]} {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              <section className="amodal__sec">
                <h3>Citizen</h3>
                <dl className="adl">
                  <div>
                    <dt>Full name</dt>
                    <dd>{selectedApp.fullName}</dd>
                  </div>
                  <div>
                    <dt>Age</dt>
                    <dd>{selectedApp.age}</dd>
                  </div>
                  <div>
                    <dt>Country</dt>
                    <dd>{selectedApp.country}</dd>
                  </div>
                  <div>
                    <dt>Discord</dt>
                    <dd>{selectedApp.discord}</dd>
                  </div>
                  <div>
                    <dt>Minecraft IGN</dt>
                    <dd>
                      {selectedApp.minecraft} <span className="review-tag">Java 1.20.1</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Account</dt>
                    <dd>{selectedApp.email || '—'}</dd>
                  </div>
                </dl>
              </section>

              <section className="amodal__sec">
                <h3>Character &amp; playstyle</h3>
                <dl className="adl">
                  <div>
                    <dt>Character name</dt>
                    <dd>{selectedApp.characterName}</dd>
                  </div>
                  <div>
                    <dt>Crew</dt>
                    <dd>{selectedApp.gang}</dd>
                  </div>
                  <div>
                    <dt>Experience</dt>
                    <dd>{selectedApp.experience}</dd>
                  </div>
                  <div>
                    <dt>Hours / week</dt>
                    <dd>{selectedApp.hoursPerWeek}</dd>
                  </div>
                  <div>
                    <dt>Mic</dt>
                    <dd>{selectedApp.hasMic}</dd>
                  </div>
                </dl>
                <div className="amodal__story">
                  <h4>Backstory</h4>
                  <p>{selectedApp.backstory || '—'}</p>
                </div>
                <div className="amodal__story">
                  <h4>Why join Koombiyo City</h4>
                  <p>{selectedApp.whyJoin || '—'}</p>
                </div>
              </section>

              <section className="amodal__sec amodal__sec--job">
                <h3>Job application</h3>
                <dl className="adl">
                  <div>
                    <dt>Job</dt>
                    <dd>{selectedApp.jobTitle || selJob?.title || '—'}</dd>
                  </div>
                  <div>
                    <dt>Category</dt>
                    <dd>{selectedApp.jobCategory || selJob?.category || '—'}</dd>
                  </div>
                  {selJob?.dept && (
                    <div>
                      <dt>Department</dt>
                      <dd>
                        {selJob.dept.name} <span className="review-tag">Official</span>
                      </dd>
                    </div>
                  )}
                  {selJob && (
                    <div>
                      <dt>Level</dt>
                      <dd>{selJob.level}</dd>
                    </div>
                  )}
                </dl>
                {selQuestions.length === 0 ? (
                  <p className="amodal__muted">No job questions on file.</p>
                ) : (
                  selQuestions.map((q, i) => (
                    <div className="amodal__story amodal__story--q" key={q.id}>
                      <h4>
                        <span>Q{i + 1}</span> {q.q}
                      </h4>
                      <p>{selectedApp.jobAnswers?.[q.id] || '—'}</p>
                    </div>
                  ))
                )}
              </section>

              <section className="amodal__sec">
                <h3>Staff note</h3>
                <textarea
                  className="input textarea"
                  rows={3}
                  maxLength={500}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Internal note — interview result, concerns, next steps…"
                  aria-label="Staff note"
                />
                <div className="amodal__note-row">
                  <span className={noteDraft.trim() === selectedApp.adminNote ? 'is-saved' : 'is-dirty'}>
                    {noteDraft.trim() === selectedApp.adminNote ? 'No unsaved changes' : 'Unsaved changes'}
                  </span>
                  <PixelButton
                    variant="dark"
                    size="sm"
                    icon={false}
                    onClick={() => void saveNote()}
                    disabled={noteDraft.trim() === selectedApp.adminNote}
                  >
                    Save note
                  </PixelButton>
                </div>
              </section>

              <section className="amodal__sec amodal__sec--danger">
                <div>
                  <h3>Danger zone</h3>
                  <p>
                    {IS_CLOUD
                      ? 'Deleting removes this application for every staff member permanently.'
                      : 'Deleting removes this application from this browser permanently.'}
                  </p>
                </div>
                {confirmDelete ? (
                  <div className="amodal__confirm">
                    <span>Really delete {selectedApp.id}?</span>
                    <button type="button" className="danger-btn" onClick={() => void handleDeleteApp()} disabled={deleting}>
                      {deleting ? 'Deleting…' : 'Yes, delete'}
                    </button>
                    <button type="button" className="ghost-btn" onClick={() => setConfirmDelete(false)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" className="danger-btn" onClick={() => setConfirmDelete(true)}>
                    <Trash2 size={14} aria-hidden="true" /> Delete application
                  </button>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div
          className="amodal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="omodal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeOrderModal();
          }}
        >
          <div className="amodal__card">
            <header className="amodal__head">
              <div>
                <span className="pixel-tag">{selectedOrder.sample ? 'SAMPLE ORDER' : 'STORE ORDER'}</span>
                <h2 id="omodal-title">
                  {selectedOrder.itemName} <span>— {selectedOrder.minecraft}</span>
                </h2>
                <p className="amodal__id">
                  {selectedOrder.id} • Placed {fmtDateTime(selectedOrder.createdAt)}
                </p>
              </div>
              <div className="amodal__head-right">
                <span className={`ostatus ostatus--${selectedOrder.status}`}>{ORDER_STATUS_LABELS[selectedOrder.status]}</span>
                <button type="button" className="amodal__close" onClick={closeOrderModal} aria-label="Close order">
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className="amodal__body">
              <div className="amodal__status">
                <span className="amodal__label">Set status</span>
                <div className="amodal__status-btns" role="group" aria-label="Set order status">
                  {ORDER_FLOW.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`ostatus-btn ostatus-btn--${s} ${selectedOrder.status === s ? 'is-active' : ''}`}
                      aria-pressed={selectedOrder.status === s}
                      onClick={() => void changeOrderStatus(s)}
                    >
                      {ORDER_ICON[s]} {ORDER_STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>

              <section className="amodal__sec">
                <h3>Order details</h3>
                <dl className="adl">
                  <div>
                    <dt>Item</dt>
                    <dd>{selectedOrder.itemName}</dd>
                  </div>
                  <div>
                    <dt>Category</dt>
                    <dd>{selectedOrder.itemCategory}</dd>
                  </div>
                  <div>
                    <dt>Total</dt>
                    <dd>
                      <b>{formatLKR(selectedOrder.price)}</b>
                    </dd>
                  </div>
                  <div>
                    <dt>Minecraft IGN</dt>
                    <dd>
                      {selectedOrder.minecraft} <span className="review-tag">Java 1.20.1</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Discord</dt>
                    <dd>{selectedOrder.discord}</dd>
                  </div>
                  <div>
                    <dt>Account</dt>
                    <dd>{selectedOrder.email || '—'}</dd>
                  </div>
                </dl>
                {selectedOrder.note && (
                  <div className="amodal__story">
                    <h4>Customer note</h4>
                    <p>{selectedOrder.note}</p>
                  </div>
                )}
              </section>

              <section className="amodal__sec">
                <h3>Staff note</h3>
                <textarea
                  className="input textarea"
                  rows={3}
                  maxLength={500}
                  value={orderNoteDraft}
                  onChange={(e) => setOrderNoteDraft(e.target.value)}
                  placeholder="Internal note — payment slip received, delivered in-game, refunds…"
                  aria-label="Staff note"
                />
                <div className="amodal__note-row">
                  <span className={orderNoteDraft.trim() === selectedOrder.adminNote ? 'is-saved' : 'is-dirty'}>
                    {orderNoteDraft.trim() === selectedOrder.adminNote ? 'No unsaved changes' : 'Unsaved changes'}
                  </span>
                  <PixelButton
                    variant="dark"
                    size="sm"
                    icon={false}
                    onClick={() => void saveOrderNote()}
                    disabled={orderNoteDraft.trim() === selectedOrder.adminNote}
                  >
                    Save note
                  </PixelButton>
                </div>
              </section>

              <section className="amodal__sec amodal__sec--danger">
                <div>
                  <h3>Danger zone</h3>
                  <p>
                    {IS_CLOUD
                      ? 'Deleting removes this order for every staff member permanently.'
                      : 'Deleting removes this order from this browser permanently.'}
                  </p>
                </div>
                {confirmOrderDelete ? (
                  <div className="amodal__confirm">
                    <span>Really delete {selectedOrder.id}?</span>
                    <button type="button" className="danger-btn" onClick={() => void handleDeleteOrder()} disabled={deleting}>
                      {deleting ? 'Deleting…' : 'Yes, delete'}
                    </button>
                    <button type="button" className="ghost-btn" onClick={() => setConfirmOrderDelete(false)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" className="danger-btn" onClick={() => setConfirmOrderDelete(true)}>
                    <Trash2 size={14} aria-hidden="true" /> Delete order
                  </button>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
