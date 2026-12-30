import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertTriangle,
  Check,
  Clock3,
  Download,
  ExternalLink,
  Eye,
  FileJson,
  FileSpreadsheet,
  Inbox,
  Lock,
  LogOut,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ADMIN, asset, SERVER } from '../config';
import {
  appsToCSV,
  deleteApplication,
  downloadFile,
  isAdminAuthed,
  loadApps,
  resetDemoData,
  setAdminAuthed,
  STATUS_LABELS,
  updateApplication,
  type AppStatus,
  type Application,
} from '../lib/applications';
import { useBodyLock } from '../lib/hooks';
import { toast } from '../lib/toast';
import { PixelButton } from '../components/PixelButton';

const STATUS_FLOW: AppStatus[] = ['pending', 'review', 'accepted', 'rejected'];

const STATUS_ICON: Record<AppStatus, ReactNode> = {
  pending: <Clock3 size={14} aria-hidden="true" />,
  review: <Eye size={14} aria-hidden="true" />,
  accepted: <Check size={15} aria-hidden="true" />,
  rejected: <X size={15} aria-hidden="true" />,
};

const FILTERS: { key: 'all' | AppStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'review', label: 'In Review' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Rejected' },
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

export function AdminPage() {
  const [authed, setAuthed] = useState<boolean>(() => isAdminAuthed());
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const [apps, setApps] = useState<Application[]>(() => loadApps());
  const [statusFilter, setStatusFilter] = useState<'all' | AppStatus>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'name'>('newest');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);

  const selected = apps.find((a) => a.id === selectedId) ?? null;
  useBodyLock(!!selected);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDelete) setConfirmDelete(false);
        else setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, confirmDelete]);

  const refresh = () => setApps(loadApps());

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === ADMIN.passcode) {
      setAdminAuthed(true);
      setAuthed(true);
      setAuthError(null);
      setPasscode('');
      setApps(loadApps());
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
    setSelectedId(null);
    toast('Console locked.', 'info');
  };

  const counts = useMemo(() => {
    const c: Record<'all' | AppStatus, number> = { all: apps.length, pending: 0, review: 0, accepted: 0, rejected: 0 };
    for (const a of apps) c[a.status] += 1;
    return c;
  }, [apps]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = apps.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return [a.id, a.fullName, a.minecraft, a.discord, a.characterName, a.gang, a.dreamJob, a.country, a.archetype].some((v) =>
        v.toLowerCase().includes(q),
      );
    });
    const sorted = [...list];
    if (sort === 'newest') sorted.sort((a, b) => b.createdAt - a.createdAt);
    else if (sort === 'oldest') sorted.sort((a, b) => a.createdAt - b.createdAt);
    else sorted.sort((a, b) => a.characterName.localeCompare(b.characterName));
    return sorted;
  }, [apps, statusFilter, query, sort]);

  const openApp = (app: Application) => {
    setSelectedId(app.id);
    setNoteDraft(app.adminNote);
    setConfirmDelete(false);
  };

  const closeModal = () => {
    setSelectedId(null);
    setConfirmDelete(false);
  };

  const changeStatus = (status: AppStatus) => {
    if (!selected || selected.status === status) return;
    const id = selected.id;
    updateApplication(id, { status });
    refresh();
    toast(
      `${id} marked ${STATUS_LABELS[status]}.`,
      status === 'accepted' ? 'success' : status === 'rejected' ? 'error' : 'info',
    );
  };

  const saveNote = () => {
    if (!selected) return;
    const clean = noteDraft.trim();
    updateApplication(selected.id, { adminNote: clean });
    setNoteDraft(clean);
    refresh();
    toast('Staff note saved.', 'success');
  };

  const handleDelete = () => {
    if (!selected) return;
    const id = selected.id;
    deleteApplication(id);
    setApps(loadApps());
    closeModal();
    toast(`${id} deleted.`, 'info');
  };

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

  const handleReset = () => {
    if (!resetArmed) {
      setResetArmed(true);
      window.setTimeout(() => setResetArmed(false), 3500);
      return;
    }
    const seeded = resetDemoData();
    setApps(seeded);
    setResetArmed(false);
    closeModal();
    toast('Demo data reset to 4 sample applications.', 'success');
  };

  // -------------------------------------------------------------------------
  // Gate
  // -------------------------------------------------------------------------
  if (!authed) {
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

          <form className="admin-gate__card" onSubmit={handleLogin} key={shakeKey}>
            <div className="admin-gate__lock">
              <Lock size={26} aria-hidden="true" />
            </div>
            <p className="pixel-tag">RESTRICTED AREA</p>
            <h1>
              STAFF <span className="txt-red">CONSOLE</span>
            </h1>
            <p className="admin-gate__lead">Enter the staff passcode to review, rate and manage whitelist applications.</p>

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
              Demo passcode: <code>{ADMIN.passcode}</code> — change it in <code>src/config.ts</code>. In this demo build
              applications live in this browser only; nothing is sent to a server.
            </p>
            <a href="#home" className="admin-gate__back">
              ← Back to the city
            </a>
          </form>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Console
  // -------------------------------------------------------------------------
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
            <span className="admin-top__chip">
              <span className="live-dot" aria-hidden="true" /> DEMO MODE — LOCAL DATA
            </span>
            <PixelButton href="#home" variant="dark" size="sm" icon={false}>
              <ExternalLink size={14} aria-hidden="true" /> &nbsp;View Site
            </PixelButton>
            <button type="button" className="admin-top__lock" onClick={handleLock}>
              <LogOut size={15} aria-hidden="true" /> Lock
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="container">
          <div className="admin-head">
            <div>
              <p className="pixel-tag">WHITELIST PIPELINE</p>
              <h1 className="admin-title">
                APPLICATION <span className="txt-red">QUEUE</span>
              </h1>
              <p className="admin-sub">
                Review citizens, set decisions and keep notes. Changes save instantly to this browser.
              </p>
            </div>
            <div className="admin-head__actions">
              <button type="button" className="admin-act" onClick={exportCSV}>
                <FileSpreadsheet size={15} aria-hidden="true" /> Export CSV
              </button>
              <button type="button" className="admin-act" onClick={exportJSON}>
                <FileJson size={15} aria-hidden="true" /> Export JSON
              </button>
              <button type="button" className={`admin-act ${resetArmed ? 'is-danger' : ''}`} onClick={handleReset}>
                {resetArmed ? <AlertTriangle size={15} aria-hidden="true" /> : <RotateCcw size={15} aria-hidden="true" />}{' '}
                {resetArmed ? 'Click again to confirm reset' : 'Reset demo data'}
              </button>
            </div>
          </div>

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
                placeholder="Search name, IGN, Discord, reference, gang, job…"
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
              <span>Crew / Job</span>
              <span>Status</span>
              <span />
            </div>

            {visible.length === 0 ? (
              <div className="aempty">
                <Inbox size={34} aria-hidden="true" />
                <h3>No applications match.</h3>
                <p>
                  {apps.length === 0
                    ? 'The queue is empty. Submit one from the whitelist page or reset the demo data.'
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
              </div>
            ) : (
              visible.map((app) => (
                <button key={app.id} type="button" className="arow" onClick={() => openApp(app)} aria-label={`Open application ${app.id} from ${app.characterName}`}>
                  <span className="arow__ref">
                    {app.id}
                    {app.sample && <em>SAMPLE</em>}
                  </span>
                  <span className="arow__date">{fmtDateTime(app.createdAt)}</span>
                  <span className="arow__citizen">
                    <b>{app.fullName}</b>
                    <i>
                      {app.minecraft} • {app.edition}
                    </i>
                  </span>
                  <span className="arow__char">
                    <b>{app.characterName}</b>
                    <i>{app.archetype}</i>
                  </span>
                  <span className="arow__crew">
                    <b>{app.gang}</b>
                    <i>{app.dreamJob}</i>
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
            <Download size={14} aria-hidden="true" /> Exports include admin notes. {visible.length} of {apps.length}{' '}
            applications shown.
          </p>
        </div>
      </main>

      {selected && (
        <div
          className="amodal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="amodal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="amodal__card">
            <header className="amodal__head">
              <div>
                <span className="pixel-tag">{selected.sample ? 'SAMPLE APPLICATION' : 'WHITELIST APPLICATION'}</span>
                <h2 id="amodal-title">
                  {selected.characterName} <span>— {selected.fullName}</span>
                </h2>
                <p className="amodal__id">
                  {selected.id} • Submitted {fmtDateTime(selected.createdAt)}
                </p>
              </div>
              <div className="amodal__head-right">
                <span className={`status-badge status-badge--${selected.status}`}>{STATUS_LABELS[selected.status]}</span>
                <button type="button" className="amodal__close" onClick={closeModal} aria-label="Close application">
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
                      className={`astatus-btn astatus-btn--${s} ${selected.status === s ? 'is-active' : ''}`}
                      aria-pressed={selected.status === s}
                      onClick={() => changeStatus(s)}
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
                    <dd>{selected.fullName}</dd>
                  </div>
                  <div>
                    <dt>Age</dt>
                    <dd>{selected.age}</dd>
                  </div>
                  <div>
                    <dt>Country</dt>
                    <dd>{selected.country}</dd>
                  </div>
                  <div>
                    <dt>Discord</dt>
                    <dd>{selected.discord}</dd>
                  </div>
                  <div>
                    <dt>Minecraft IGN</dt>
                    <dd>
                      {selected.minecraft} <span className="review-tag">{selected.edition}</span>
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="amodal__sec">
                <h3>Character</h3>
                <dl className="adl">
                  <div>
                    <dt>Archetype</dt>
                    <dd>{selected.archetype}</dd>
                  </div>
                  <div>
                    <dt>Character name</dt>
                    <dd>{selected.characterName}</dd>
                  </div>
                  <div>
                    <dt>Crew</dt>
                    <dd>{selected.gang}</dd>
                  </div>
                  <div>
                    <dt>Dream job</dt>
                    <dd>{selected.dreamJob}</dd>
                  </div>
                  <div>
                    <dt>Experience</dt>
                    <dd>{selected.experience}</dd>
                  </div>
                  <div>
                    <dt>Hours / week</dt>
                    <dd>{selected.hoursPerWeek}</dd>
                  </div>
                  <div>
                    <dt>Mic</dt>
                    <dd>{selected.hasMic}</dd>
                  </div>
                </dl>
                <div className="amodal__story">
                  <h4>Backstory</h4>
                  <p>{selected.backstory || '—'}</p>
                </div>
                <div className="amodal__story">
                  <h4>Why join Koombiyo City</h4>
                  <p>{selected.whyJoin || '—'}</p>
                </div>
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
                  <span className={noteDraft.trim() === selected.adminNote ? 'is-saved' : 'is-dirty'}>
                    {noteDraft.trim() === selected.adminNote ? 'No unsaved changes' : 'Unsaved changes'}
                  </span>
                  <PixelButton variant="dark" size="sm" icon={false} onClick={saveNote} disabled={noteDraft.trim() === selected.adminNote}>
                    Save note
                  </PixelButton>
                </div>
              </section>

              <section className="amodal__sec amodal__sec--danger">
                <div>
                  <h3>Danger zone</h3>
                  <p>Deleting removes this application from this browser permanently.</p>
                </div>
                {confirmDelete ? (
                  <div className="amodal__confirm">
                    <span>Really delete {selected.id}?</span>
                    <button type="button" className="danger-btn" onClick={handleDelete}>
                      Yes, delete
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
    </div>
  );
}
