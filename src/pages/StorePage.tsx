import { useCallback, useEffect, useMemo, useState, type ComponentType, type FormEvent } from 'react';
import {
  BadgeCheck,
  Banknote,
  Car,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Crown,
  Flag,
  Gem,
  Loader2,
  MessagesSquare,
  Palette,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  Wrench,
  X,
  type LucideProps,
} from 'lucide-react';
import { SERVER, STORE_PAYMENT } from '../config';
import {
  formatLKR,
  STORE_CATEGORIES,
  STORE_ITEMS,
  type StoreCategory,
  type StoreIconName,
  type StoreItem,
} from '../data/store';
import { EMPTY_ORDER, ORDER_STATUS_LABELS, type Order, type OrderForm, type OrderStatus } from '../lib/types';
import { findOrder, myOrders, submitOrder } from '../lib/data';
import { useAuth } from '../lib/auth';
import { copyText, toast } from '../lib/toast';
import { useBodyLock } from '../lib/hooks';
import { Navbar } from '../components/Navbar';
import { Footer } from '../sections/Footer';
import { BackToTop } from '../components/ScrollUI';
import { GoogleButton } from '../components/GoogleButton';
import { PixelButton } from '../components/PixelButton';
import { Reveal } from '../components/Reveal';

const ITEM_ICONS: Record<StoreIconName, ComponentType<LucideProps>> = {
  Crown,
  Gem,
  Coins,
  Banknote,
  Wallet,
  Car,
  Plane,
  Wrench,
  BadgeCheck,
  Palette,
  Sparkles,
  Flag,
  Users,
};

function ItemIcon({ name, size = 24 }: { name: StoreIconName; size?: number }) {
  const Icon = ITEM_ICONS[name] ?? Crown;
  return <Icon size={size} aria-hidden="true" />;
}

type OrderErrors = { minecraft?: string; discord?: string };

function fmtDate(ts: number) {
  return new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`ostatus ostatus--${status}`}>{ORDER_STATUS_LABELS[status]}</span>;
}

export function StorePage() {
  const { cloud, ready: authReady, user, busy: authBusy, signIn } = useAuth();

  const [cat, setCat] = useState<'All' | StoreCategory>('All');
  const [activeItem, setActiveItem] = useState<StoreItem | null>(null);
  const [placed, setPlaced] = useState<Order | null>(null);

  const [minecraft, setMinecraft] = useState('');
  const [discord, setDiscord] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<OrderErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const [mine, setMine] = useState<Order[]>([]);
  const [mineLoading, setMineLoading] = useState(false);
  const [trackRef, setTrackRef] = useState('');
  const [trackResult, setTrackResult] = useState<Order | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);

  useBodyLock(!!activeItem);

  const items = useMemo(() => STORE_ITEMS.filter((i) => cat === 'All' || i.category === cat), [cat]);
  const counts = useMemo(() => {
    const c: Record<'All' | StoreCategory, number> = {
      All: STORE_ITEMS.length,
      Ranks: 0,
      Currency: 0,
      Vehicles: 0,
      Cosmetics: 0,
      Gangs: 0,
    };
    for (const i of STORE_ITEMS) c[i.category] += 1;
    return c;
  }, []);

  const refreshMine = useCallback(async () => {
    setMineLoading(true);
    try {
      setMine(await myOrders(user));
    } catch {
      // my-orders is a convenience list; tracking by reference still works
    } finally {
      setMineLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshMine();
  }, [refreshMine, placed]);

  useEffect(() => {
    if (!activeItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) setActiveItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeItem, submitting]);

  const openOrder = (item: StoreItem) => {
    setActiveItem(item);
    setPlaced(null);
    setErrors({});
    setMinecraft('');
    setDiscord('');
    setNote('');
  };

  const closeModal = () => {
    if (submitting) return;
    setActiveItem(null);
    setPlaced(null);
    setErrors({});
  };

  const handleOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeItem || submitting) return;
    const errs: OrderErrors = {};
    if (!/^[A-Za-z0-9_]{3,16}$/.test(minecraft.trim())) {
      errs.minecraft = 'Minecraft usernames are 3–16 letters, numbers or underscores.';
    }
    if (discord.trim().length < 3) errs.discord = 'Enter your Discord username (min 3 characters).';
    if (Object.keys(errs).length) {
      setErrors(errs);
      toast('Fix the highlighted fields to place your order.', 'error');
      return;
    }
    if (cloud && !user) {
      toast('Sign in with Google first so staff can link this order to your account.', 'info');
      return;
    }
    setSubmitting(true);
    try {
      const form: OrderForm = {
        ...EMPTY_ORDER,
        itemId: activeItem.id,
        itemName: activeItem.name,
        itemCategory: activeItem.category,
        price: activeItem.price,
        minecraft: minecraft.trim(),
        discord: discord.trim(),
        note: note.trim(),
      };
      const order = await submitOrder(form, user);
      setPlaced(order);
      toast(`Order ${order.id} placed!`, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not place the order right now. Try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const copyTextValue = async (value: string, label: string) => {
    const ok = await copyText(value);
    toast(ok ? `${label} copied.` : 'Copy blocked — select the text and copy it manually.', ok ? 'success' : 'error');
  };

  const handleTrack = async () => {
    const key = trackRef.trim().toUpperCase();
    setTrackRef(key);
    if (!key) {
      setTrackError('Enter your order reference (e.g. ORD-XXXXXX).');
      setTrackResult(null);
      return;
    }
    setTracking(true);
    setTrackError(null);
    try {
      const order = await findOrder(key);
      if (!order) {
        setTrackError(`No order found for ${key}. Check the reference and try again.`);
        setTrackResult(null);
      } else {
        setTrackResult(order);
      }
    } catch {
      setTrackError('Could not look up that order right now. Try again in a moment.');
      setTrackResult(null);
    } finally {
      setTracking(false);
    }
  };

  const needSignIn = cloud && authReady && !user;

  return (
    <>
      <Navbar onStore />

      <main id="main" className="store">
        <section className="store-hero">
          <div className="store-hero__grid" aria-hidden="true" />
          <div className="store-hero__glow" aria-hidden="true" />
          <div className="container store-hero__inner">
            <p className="pixel-tag">CITY STORE • SEASON 01</p>
            <h1 className="store-hero__title">
              GEAR UP. <span className="txt-red">STAND OUT.</span>
            </h1>
            <p className="store-hero__lead">
              VIP ranks, in-game cash, exclusive rides and crew packs for Koombiyo City. Pick an item, place your
              order and pay by bank transfer, eZ Cash or a Discord ticket — staff deliver every perk in-game.
            </p>
            <ol className="store-hero__steps">
              <li>
                <span>01</span> Choose an item
              </li>
              <li>
                <span>02</span> Place the order
              </li>
              <li>
                <span>03</span> Pay + send the slip
              </li>
              <li>
                <span>04</span> Delivered within 24h
              </li>
            </ol>
          </div>
        </section>

        <section className="store-catalog" aria-label="Store items">
          <div className="container">
            <div className="store-tabs" role="group" aria-label="Filter store items by category">
              {(['All', ...STORE_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`store-tab ${cat === c ? 'is-active' : ''}`}
                  aria-pressed={cat === c}
                  onClick={() => setCat(c)}
                >
                  {c === 'All' ? 'All Items' : c}
                  <span>{counts[c]}</span>
                </button>
              ))}
            </div>

            <div className="store-grid">
              {items.map((item) => (
                <article key={item.id} className={`store-card ${item.popular ? 'is-popular' : ''}`}>
                  <div className="store-card__top">
                    <span className="store-card__icon">
                      <ItemIcon name={item.icon} size={28} />
                    </span>
                    <div className="store-card__tags">
                      {item.popular && <span className="store-card__badge">POPULAR</span>}
                      {item.tag && <span className="store-card__tag">{item.tag}</span>}
                    </div>
                  </div>
                  <span className="store-card__cat">{item.category}</span>
                  <h3 className="store-card__name">{item.name}</h3>
                  <p className="store-card__tagline">{item.tagline}</p>
                  <p className="store-card__desc">{item.desc}</p>
                  <ul className="store-card__features">
                    {item.features.map((f) => (
                      <li key={f}>
                        <Check size={14} aria-hidden="true" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="store-card__foot">
                    <div className="store-card__price">
                      <b>{formatLKR(item.price)}</b>
                      <span>one-time · LKR</span>
                    </div>
                    <PixelButton variant={item.popular ? 'gold' : 'red'} size="sm" onClick={() => openOrder(item)}>
                      Order Now
                    </PixelButton>
                  </div>
                </article>
              ))}
            </div>

            <div className="store-terms">
              <ShieldCheck size={16} aria-hidden="true" />
              <p>
                Store items are cosmetic or convenience perks only — nothing here gives a combat advantage or breaks
                roleplay rules. Orders are reviewed by staff; payment is manual (<b>{STORE_PAYMENT.method}</b>).
              </p>
            </div>
          </div>
        </section>

        <section id="my-orders" className="store-orders">
          <div className="container">
            <Reveal>
              <div className="store-orders__head">
                <div>
                  <p className="pixel-tag">ORDER TRACKING</p>
                  <h2 className="store-orders__title">
                    MY <span className="txt-red">ORDERS</span>
                  </h2>
                </div>
                <div className="store-track">
                  <input
                    className="input"
                    type="text"
                    placeholder="ORD-XXXXXX"
                    aria-label="Order reference"
                    value={trackRef}
                    onChange={(e) => setTrackRef(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleTrack();
                      }
                    }}
                    maxLength={12}
                    spellCheck={false}
                  />
                  <PixelButton variant="red" size="sm" icon={false} disabled={tracking} onClick={() => void handleTrack()}>
                    {tracking ? 'Checking…' : (
                      <>
                        <Search size={14} aria-hidden="true" /> &nbsp;Track
                      </>
                    )}
                  </PixelButton>
                </div>
              </div>
            </Reveal>

            {trackError && (
              <p className="store-track__error" role="alert">
                {trackError}
              </p>
            )}

            {trackResult && (
              <div className="store-order store-order--tracked" aria-live="polite">
                <span className="store-order__ref">{trackResult.id}</span>
                <span className="store-order__item">
                  <b>{trackResult.itemName}</b>
                  <i>{trackResult.itemCategory}</i>
                </span>
                <span className="store-order__price">{formatLKR(trackResult.price)}</span>
                <span className="store-order__date">{fmtDate(trackResult.createdAt)}</span>
                <OrderStatusBadge status={trackResult.status} />
              </div>
            )}

            <div className="store-mine">
              {cloud && !user ? (
                <div className="store-mine__empty">
                  <ShieldCheck size={26} aria-hidden="true" />
                  <p>Sign in with Google to see the orders placed from your account.</p>
                  {cloud && authReady && (
                    <GoogleButton onClick={() => void signIn()} busy={authBusy}>
                      Sign in with Google
                    </GoogleButton>
                  )}
                </div>
              ) : mineLoading ? (
                <div className="store-mine__empty">
                  <Loader2 size={24} className="spin" aria-hidden="true" />
                  <p>Loading your orders…</p>
                </div>
              ) : mine.length === 0 ? (
                <div className="store-mine__empty">
                  <ShieldCheck size={26} aria-hidden="true" />
                  <p>
                    No orders yet{cloud ? ' on this account' : ' on this device'}. Pick something from the catalog
                    above and it will show up here.
                  </p>
                </div>
              ) : (
                <div className="store-order-list">
                  {mine.map((o) => (
                    <div key={o.id} className="store-order">
                      <span className="store-order__ref">{o.id}</span>
                      <span className="store-order__item">
                        <b>{o.itemName}</b>
                        <i>{o.itemCategory}</i>
                      </span>
                      <span className="store-order__price">{formatLKR(o.price)}</span>
                      <span className="store-order__date">{fmtDate(o.createdAt)}</span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="store-orders__note">
              <MessagesSquare size={14} aria-hidden="true" /> After placing an order, pay via <b>{STORE_PAYMENT.method}</b>{' '}
              and send your payment slip to staff in a Discord ticket with your order reference. Staff update the
              status here once payment is confirmed.
            </p>
          </div>
        </section>
      </main>

      <Footer />
      <BackToTop />

      {activeItem && (
        <div
          className="store-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="store-modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="store-modal__card">
            <button type="button" className="store-modal__close" onClick={closeModal} aria-label="Close checkout">
              <X size={20} aria-hidden="true" />
            </button>

            {placed ? (
              <div className="store-success" role="status">
                <div className="store-success__icon">
                  <CheckCircle2 size={42} aria-hidden="true" />
                </div>
                <p className="pixel-tag">ORDER PLACED</p>
                <h3 id="store-modal-title" className="store-success__title">
                  NEXT STOP: <span className="txt-red">PAYMENT.</span>
                </h3>
                <p className="store-success__desc">
                  Your order for <b>{placed.itemName}</b> is with staff. Copy your reference, pay the amount and send
                  the slip on Discord.
                </p>

                <div className="store-success__ref">
                  <span>Order reference</span>
                  <b>{placed.id}</b>
                  <button type="button" onClick={() => void copyTextValue(placed.id, 'Order reference')}>
                    <Copy size={14} aria-hidden="true" /> Copy
                  </button>
                </div>

                <div className="store-pay">
                  <h4>
                    <Banknote size={16} aria-hidden="true" /> How to pay
                  </h4>
                  <dl>
                    <div>
                      <dt>Method</dt>
                      <dd>{STORE_PAYMENT.method}</dd>
                    </div>
                    <div>
                      <dt>Bank</dt>
                      <dd>{STORE_PAYMENT.bank}</dd>
                    </div>
                    <div>
                      <dt>Account name</dt>
                      <dd>{STORE_PAYMENT.accountName}</dd>
                    </div>
                    <div>
                      <dt>Account number</dt>
                      <dd>
                        <b>{STORE_PAYMENT.accountNumber}</b>
                        <button type="button" onClick={() => void copyTextValue(STORE_PAYMENT.accountNumber, 'Account number')}>
                          <Copy size={13} aria-hidden="true" /> Copy
                        </button>
                      </dd>
                    </div>
                    <div>
                      <dt>Amount</dt>
                      <dd>
                        <b>{formatLKR(placed.price)}</b>
                      </dd>
                    </div>
                    <div>
                      <dt>Reference</dt>
                      <dd>
                        <b>{placed.id}</b>
                      </dd>
                    </div>
                  </dl>
                  <p className="store-pay__note">{STORE_PAYMENT.note}</p>
                </div>

                <div className="store-success__actions">
                  <PixelButton href={SERVER.discord} target="_blank" rel="noreferrer noopener">
                    Open a Discord ticket
                  </PixelButton>
                  <PixelButton variant="dark" icon={false} onClick={closeModal}>
                    Keep shopping
                  </PixelButton>
                </div>
                <p className="store-success__hint">
                  Your order is now in the staff panel under <b>Store Orders</b>. Staff mark it <b>Paid</b>, then{' '}
                  <b>Delivered</b> once the perks are on your account.
                </p>
              </div>
            ) : (
              <form onSubmit={(e) => void handleOrder(e)} noValidate>
                <p className="pixel-tag">CHECKOUT</p>
                <h3 id="store-modal-title" className="store-modal__title">
                  ORDER — {activeItem.name}
                </h3>

                <div className="store-modal__item">
                  <span className="store-modal__icon">
                    <ItemIcon name={activeItem.icon} size={26} />
                  </span>
                  <div>
                    <b>{activeItem.name}</b>
                    <span>{activeItem.tagline}</span>
                  </div>
                  <strong>{formatLKR(activeItem.price)}</strong>
                </div>

                {needSignIn && (
                  <div className="store-modal__signin">
                    <ShieldCheck size={16} aria-hidden="true" />
                    <p>Sign in with Google first so staff can link this order to your account.</p>
                    <GoogleButton onClick={() => void signIn()} busy={authBusy}>
                      Sign in with Google
                    </GoogleButton>
                  </div>
                )}
                {cloud && user && (
                  <p className="store-modal__account">
                    <ShieldCheck size={14} aria-hidden="true" /> Ordering as <b>{user.email}</b>
                  </p>
                )}

                <div className="field-grid">
                  <div className={`field ${errors.minecraft ? 'has-error' : ''}`}>
                    <label className="field__label" htmlFor="ord-ign">
                      Minecraft username (IGN)<span className="field__req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="ord-ign"
                      className="input"
                      type="text"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="YourInGameName"
                      maxLength={16}
                      value={minecraft}
                      onChange={(e) => {
                        setMinecraft(e.target.value);
                        setErrors((er) => (er.minecraft ? { ...er, minecraft: undefined } : er));
                      }}
                      aria-invalid={!!errors.minecraft}
                    />
                    {errors.minecraft ? (
                      <p className="field__error" role="alert">
                        {errors.minecraft}
                      </p>
                    ) : (
                      <p className="field__hint">Java Edition 1.20.1 — perks are delivered to this account.</p>
                    )}
                  </div>
                  <div className={`field ${errors.discord ? 'has-error' : ''}`}>
                    <label className="field__label" htmlFor="ord-discord">
                      Discord username<span className="field__req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="ord-discord"
                      className="input"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="username"
                      maxLength={40}
                      value={discord}
                      onChange={(e) => {
                        setDiscord(e.target.value);
                        setErrors((er) => (er.discord ? { ...er, discord: undefined } : er));
                      }}
                      aria-invalid={!!errors.discord}
                    />
                    {errors.discord && (
                      <p className="field__error" role="alert">
                        {errors.discord}
                      </p>
                    )}
                  </div>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="ord-note">
                    Order note <span className="field__opt">(optional)</span>
                  </label>
                  <textarea
                    id="ord-note"
                    className="input textarea"
                    rows={3}
                    maxLength={300}
                    placeholder="e.g. gang name, preferred plate, colour choice, anything staff should know…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <p className="store-modal__delivery">
                  Perks are delivered in-game to your IGN within 24 hours of payment confirmation. Payment is manual —{' '}
                  <b>{STORE_PAYMENT.method}</b> — and you’ll get the bank details on the next screen.
                </p>

                <div className="store-modal__actions">
                  <PixelButton variant="dark" icon={false} type="button" onClick={closeModal} disabled={submitting}>
                    Cancel
                  </PixelButton>
                  <PixelButton variant="red" icon={false} type="submit" disabled={submitting || needSignIn}>
                    {submitting ? (
                      <>
                        <Loader2 size={15} className="spin" aria-hidden="true" /> &nbsp;Placing order…
                      </>
                    ) : (
                      `Place order — ${formatLKR(activeItem.price)}`
                    )}
                  </PixelButton>
                </div>
                {!cloud && (
                  <p className="store-modal__demo">
                    Demo mode: orders are stored in this browser and appear in the Staff Panel → Store Orders.
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
