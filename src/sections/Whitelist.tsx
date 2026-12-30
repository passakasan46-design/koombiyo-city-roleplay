import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Clock3,
  Coins,
  Copy,
  Edit3,
  FileText,
  Send,
  Shield,
  Skull,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  ARCHETYPES,
  COUNTRIES,
  EXPERIENCE_LEVELS,
  GANGS,
  JOBS,
  MIC_OPTIONS,
  WHITELIST_RULES,
} from '../data/content';
import {
  createApplication,
  clearDraft,
  EMPTY_FORM,
  findApplication,
  getMyRefs,
  HOURS_OPTIONS,
  isFormDirty,
  loadDraft,
  saveDraft,
  STATUS_LABELS,
  type AppForm,
  type AppStatus,
  type Application,
  type Draft,
} from '../lib/applications';
import { copyText, toast } from '../lib/toast';
import { PixelButton } from '../components/PixelButton';
import { PixelIcon } from '../components/PixelIcon';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

export interface Prefill {
  job?: string;
  gang?: string;
  ts: number;
}

const STEPS = [
  { title: 'Identity', sub: 'Who you are' },
  { title: 'Character', sub: 'Who you play' },
  { title: 'Playstyle', sub: 'How you RP' },
  { title: 'Review', sub: 'Send it' },
];

const ARCHETYPE_ICONS: Record<string, ReactNode> = {
  Civilian: <Briefcase size={20} aria-hidden="true" />,
  Hustler: <Coins size={20} aria-hidden="true" />,
  'Gang Member': <Skull size={20} aria-hidden="true" />,
  'Law Enforcement': <Shield size={20} aria-hidden="true" />,
};

const STATUS_TONE: Record<AppStatus, string> = {
  pending: 'amber',
  review: 'blue',
  accepted: 'green',
  rejected: 'red',
};

const STATUS_MESSAGE: Record<AppStatus, string> = {
  pending: 'Sitting with staff for review. Most applications are answered within 48 hours.',
  review: 'Staff are discussing your application right now. Keep an eye on Discord.',
  accepted: 'Congratulations — you are whitelisted! Join the Discord, grab the server IP and start your life in Colombo.',
  rejected: 'Not accepted this time. You can refine your answers and reapply next season.',
};

type FormErrors = Partial<Record<keyof AppForm, string>>;

function validateStep(s: number, f: AppForm): FormErrors {
  const e: FormErrors = {};
  if (s === 0) {
    if (f.fullName.trim().length < 3) e.fullName = 'Enter your name (at least 3 characters).';
    const age = Number(f.age);
    if (!f.age.trim() || !Number.isFinite(age) || age < 13 || age > 99) e.age = 'Age must be between 13 and 99.';
    if (!f.country) e.country = 'Select your country.';
    if (f.discord.trim().length < 3) e.discord = 'Enter your Discord username (min 3 characters).';
    if (!/^[A-Za-z0-9_]{3,16}$/.test(f.minecraft.trim())) e.minecraft = 'Minecraft usernames are 3–16 letters, numbers or underscores.';
  }
  if (s === 1) {
    if (!f.archetype) e.archetype = 'Pick the path your character starts on.';
    if (f.characterName.trim().length < 2) e.characterName = 'Give your character a name.';
    if (!f.gang) e.gang = 'Choose a crew — or pick Independent.';
    if (!f.dreamJob) e.dreamJob = 'Pick a dream job — or Not sure yet.';
    const len = f.backstory.trim().length;
    if (len < 80) e.backstory = `Tell us a bit more — ${len}/80 characters minimum.`;
    else if (len > 1000) e.backstory = 'Keep it under 1,000 characters.';
  }
  if (s === 2) {
    if (!f.experience) e.experience = 'Select your RP experience.';
    if (!f.hoursPerWeek) e.hoursPerWeek = 'How often will you play?';
    if (!f.hasMic) e.hasMic = 'Select your mic situation.';
    if (f.whyJoin.trim().length < 40) e.whyJoin = `Tell us why you want in — ${f.whyJoin.trim().length}/40 characters minimum.`;
    if (!f.rulesAgreed) e.rulesAgreed = 'You must agree to the house rules.';
    if (!f.originalAgreed) e.originalAgreed = 'Please confirm your answers are your own.';
  }
  return e;
}

function Field({
  label,
  htmlFor,
  hint,
  error,
  required = true,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label className="field__label" htmlFor={htmlFor}>
        {label}
        {required && <span className="field__req" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint">{hint}</p>
      ) : null}
    </div>
  );
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function Whitelist({ prefill }: { prefill: Prefill | null }) {
  const [initialDraft] = useState<Draft | null>(() => loadDraft());
  const [form, setForm] = useState<AppForm>(() => initialDraft?.form ?? EMPTY_FORM);
  const [step, setStep] = useState<number>(() => initialDraft?.step ?? 0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [restored, setRestored] = useState<boolean>(() => !!initialDraft && isFormDirty(initialDraft.form));
  const [submitted, setSubmitted] = useState<Application | null>(null);
  const [prefillNote, setPrefillNote] = useState<string | null>(null);

  const [trackRef, setTrackRef] = useState('');
  const [trackResult, setTrackResult] = useState<Application | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [myRefs, setMyRefs] = useState<string[]>(() => getMyRefs());

  const formTopRef = useRef<HTMLDivElement>(null);
  const trackerRef = useRef<HTMLDivElement>(null);

  // Draft autosave
  useEffect(() => {
    if (!isFormDirty(form)) return;
    const t = window.setTimeout(() => {
      saveDraft({ form, step, savedAt: Date.now() });
      setSavedAt(Date.now());
    }, 450);
    return () => window.clearTimeout(t);
  }, [form, step]);

  // Prefill from Jobs / Gangs sections
  useEffect(() => {
    if (!prefill) return;
    setForm((f) => ({
      ...f,
      ...(prefill.job ? { dreamJob: prefill.job } : {}),
      ...(prefill.gang ? { gang: prefill.gang } : {}),
    }));
    setSubmitted(null);
    setErrors({});
    setStep(1);
    setPrefillNote(
      prefill.job
        ? `Dream job prefilled: ${prefill.job}`
        : prefill.gang
          ? `Crew prefilled: ${prefill.gang}`
          : null,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill?.ts]);

  const set = <K extends keyof AppForm>(key: K, value: AppForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const scrollToFormTop = () => {
    const el = formTopRef.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const goToStep = (next: number) => {
    setErrors({});
    setStep(next);
    scrollToFormTop();
  };

  const handleNext = () => {
    const stepErrors = validateStep(step, form);
    if (Object.keys(stepErrors).length) {
      setErrors(stepErrors);
      toast('Fix the highlighted fields to continue.', 'error');
      return;
    }
    goToStep(Math.min(3, step + 1));
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  };

  const checkStatus = (rawRef: string) => {
    const key = rawRef.trim().toUpperCase();
    setTrackRef(key);
    if (!key) {
      setTrackError('Enter your reference ID (e.g. KC-XXXXXX).');
      setTrackResult(null);
      return;
    }
    const app = findApplication(key);
    if (!app) {
      setTrackError(`No application found for ${key}. Check the ID and try again.`);
      setTrackResult(null);
      return;
    }
    setTrackError(null);
    setTrackResult(app);
  };

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }
    const step0 = validateStep(0, form);
    const step1 = validateStep(1, form);
    const step2 = validateStep(2, form);
    if (Object.keys(step0).length || Object.keys(step1).length || Object.keys(step2).length) {
      if (Object.keys(step0).length) {
        setErrors(step0);
        setStep(0);
      } else if (Object.keys(step1).length) {
        setErrors(step1);
        setStep(1);
      } else {
        setErrors(step2);
        setStep(2);
      }
      toast('Some answers still need attention before submitting.', 'error');
      scrollToFormTop();
      return;
    }

    const app = createApplication(form);
    clearDraft();
    setSubmitted(app);
    setSavedAt(null);
    setRestored(false);
    setPrefillNote(null);
    setForm(EMPTY_FORM);
    setStep(0);
    setErrors({});
    setMyRefs(getMyRefs());
    checkStatus(app.id);
    toast(`Application ${app.id} submitted!`, 'success');
    scrollToFormTop();
  };

  const startAnother = () => {
    setSubmitted(null);
    setErrors({});
    setStep(0);
    scrollToFormTop();
  };

  const copyRef = async (ref: string) => {
    const ok = await copyText(ref);
    toast(ok ? `Reference ${ref} copied.` : 'Copy blocked — select the reference and copy it manually.', ok ? 'success' : 'error');
  };

  const backstoryLen = form.backstory.trim().length;
  const whyLen = form.whyJoin.trim().length;

  return (
    <section id="whitelist" className="section whitelist">
      <div className="container">
        <Reveal>
          <SectionHead
            tag="WHITELIST"
            title={
              <>
                YOUR STORY <span className="txt-red">STARTS HERE.</span>
              </>
            }
            lead="Whitelisting keeps Koombiyo City serious. Fill in four short steps, tell us who your character is, and staff will review your application. Free to apply — all you need is a Minecraft account and a story."
            right={
              <div className="wl-note">
                <PixelIcon name="book" size={34} />
                <div>
                  <b>Reviewed by humans</b>
                  <span>Usually within 48 hours. Effort in your backstory goes a long way.</span>
                </div>
              </div>
            }
          />
        </Reveal>

        <div className="wl-layout">
          <Reveal className="wl-main-wrap">
            <div className="wl-card" ref={formTopRef}>
              {submitted ? (
                <div className="wl-success" role="status">
                  <div className="wl-success__icon">
                    <CheckCircle2 size={46} aria-hidden="true" />
                  </div>
                  <p className="pixel-tag">APPLICATION RECEIVED</p>
                  <h3 className="wl-success__title">
                    YOU’RE ON THE <span className="txt-red">LIST.</span>
                  </h3>
                  <p className="wl-success__desc">
                    Thanks, <b>{submitted.characterName || submitted.fullName}</b>. Your application is in the queue
                    for staff review. Save your reference ID — you’ll need it to track the status.
                  </p>
                  <div className="wl-success__ref">
                    <span>Your reference ID</span>
                    <b>{submitted.id}</b>
                    <button type="button" className="wl-success__copy" onClick={() => copyRef(submitted.id)}>
                      <Copy size={14} aria-hidden="true" /> Copy
                    </button>
                  </div>
                  <div className="wl-success__meta">
                    <span>
                      <Clock3 size={14} aria-hidden="true" /> Submitted {formatDate(submitted.createdAt)}
                    </span>
                    <span>
                      <FileText size={14} aria-hidden="true" /> Status: {STATUS_LABELS[submitted.status]}
                    </span>
                  </div>
                  <div className="wl-success__actions">
                    <PixelButton
                      variant="gold"
                      onClick={() => {
                        trackerRef.current?.scrollIntoView({
                          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                          block: 'center',
                        });
                      }}
                    >
                      Track this application
                    </PixelButton>
                    <PixelButton variant="dark" icon={false} onClick={startAnother}>
                      Submit another application
                    </PixelButton>
                  </div>
                  <p className="wl-success__hint">
                    Demo note: your application is saved in this browser. Staff can open the console from the footer
                    (“Staff Panel”) to review it.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  {restored && (
                    <div className="wl-banner wl-banner--info">
                      <Sparkles size={15} aria-hidden="true" />
                      Draft restored from your last visit — pick up where you left off.
                    </div>
                  )}

                  <ol className="wl-steps" aria-label="Application steps">
                    {STEPS.map((s, i) => {
                      const state = i === step ? 'is-active' : i < step ? 'is-done' : '';
                      return (
                        <li key={s.title} className={`wl-step ${state}`}>
                          <button
                            type="button"
                            className="wl-step__btn"
                            onClick={() => {
                              if (i < step) goToStep(i);
                            }}
                            disabled={i >= step}
                            aria-current={i === step ? 'step' : undefined}
                          >
                            <span className="wl-step__num">{i < step ? '✓' : String(i + 1).padStart(2, '0')}</span>
                            <span className="wl-step__text">
                              <b>{s.title}</b>
                              <i>{s.sub}</i>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="wl-panel" key={step}>
                    {step === 0 && (
                      <>
                        <h3 className="wl-form-title">
                          <span>01</span> Identity
                        </h3>
                        <p className="wl-form-sub">
                          Tell us who is behind the keyboard. Your details stay between you and staff.
                        </p>
                        <div className="field-grid">
                          <Field label="Full name or alias" htmlFor="wl-name" error={errors.fullName}>
                            <input
                              id="wl-name"
                              className="input"
                              type="text"
                              autoComplete="name"
                              placeholder="e.g. Dinuka Perera"
                              maxLength={60}
                              value={form.fullName}
                              onChange={(e) => set('fullName', e.target.value)}
                              aria-invalid={!!errors.fullName}
                            />
                          </Field>
                          <Field label="Age" htmlFor="wl-age" error={errors.age} hint="You must be 13 or older to apply.">
                            <input
                              id="wl-age"
                              className="input"
                              type="number"
                              inputMode="numeric"
                              min={13}
                              max={99}
                              placeholder="18"
                              value={form.age}
                              onChange={(e) => set('age', e.target.value)}
                              aria-invalid={!!errors.age}
                            />
                          </Field>
                          <Field label="Country" htmlFor="wl-country" error={errors.country}>
                            <select
                              id="wl-country"
                              className={`input select ${form.country ? '' : 'is-placeholder'}`}
                              value={form.country}
                              onChange={(e) => set('country', e.target.value)}
                              aria-invalid={!!errors.country}
                            >
                              <option value="">Select your country</option>
                              {COUNTRIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field
                            label="Discord username"
                            htmlFor="wl-discord"
                            error={errors.discord}
                            hint="We use this to deliver your whitelist result."
                          >
                            <input
                              id="wl-discord"
                              className="input"
                              type="text"
                              autoComplete="off"
                              spellCheck={false}
                              placeholder="username"
                              maxLength={40}
                              value={form.discord}
                              onChange={(e) => set('discord', e.target.value)}
                              aria-invalid={!!errors.discord}
                            />
                          </Field>
                          <Field
                            label="Minecraft username (IGN)"
                            htmlFor="wl-ign"
                            error={errors.minecraft}
                            hint="3–16 characters: letters, numbers, underscores."
                          >
                            <input
                              id="wl-ign"
                              className="input"
                              type="text"
                              autoComplete="off"
                              autoCapitalize="none"
                              spellCheck={false}
                              placeholder="YourInGameName"
                              maxLength={16}
                              value={form.minecraft}
                              onChange={(e) => set('minecraft', e.target.value)}
                              aria-invalid={!!errors.minecraft}
                            />
                          </Field>
                          <Field label="Minecraft edition" error={undefined}>
                            <div className="seg" role="group" aria-label="Minecraft edition">
                              {(['Java', 'Bedrock'] as const).map((ed) => (
                                <button
                                  key={ed}
                                  type="button"
                                  className={`seg__btn ${form.edition === ed ? 'is-active' : ''}`}
                                  aria-pressed={form.edition === ed}
                                  onClick={() => set('edition', ed)}
                                >
                                  {ed}
                                </button>
                              ))}
                            </div>
                          </Field>
                        </div>
                      </>
                    )}

                    {step === 1 && (
                      <>
                        {prefillNote && (
                          <div className="wl-banner wl-banner--prefill">
                            <Sparkles size={15} aria-hidden="true" />
                            {prefillNote} — you can change it below any time.
                          </div>
                        )}
                        <h3 className="wl-form-title">
                          <span>02</span> Your Character
                        </h3>
                        <p className="wl-form-sub">
                          Every citizen has a story. Pick your archetype, name your character and give us the
                          backstory staff will remember.
                        </p>

                        <div className="field">
                          <span className="field__label" id="wl-arch-label">
                            Starting archetype<span className="field__req" aria-hidden="true">*</span>
                          </span>
                          <div className="arch-grid" role="group" aria-labelledby="wl-arch-label">
                            {ARCHETYPES.map((a) => (
                              <button
                                key={a.id}
                                type="button"
                                className={`arch-card ${form.archetype === a.id ? 'is-active' : ''}`}
                                aria-pressed={form.archetype === a.id}
                                onClick={() => set('archetype', a.id)}
                              >
                                <span className="arch-card__icon">{ARCHETYPE_ICONS[a.id]}</span>
                                <span className="arch-card__label">{a.label}</span>
                                <span className="arch-card__desc">{a.desc}</span>
                              </button>
                            ))}
                          </div>
                          {errors.archetype && (
                            <p className="field__error" role="alert">
                              {errors.archetype}
                            </p>
                          )}
                        </div>

                        <div className="field-grid">
                          <Field label="Character name" htmlFor="wl-char" error={errors.characterName}>
                            <input
                              id="wl-char"
                              className="input"
                              type="text"
                              placeholder="e.g. Kavi “Taxi” Silva"
                              maxLength={40}
                              value={form.characterName}
                              onChange={(e) => set('characterName', e.target.value)}
                              aria-invalid={!!errors.characterName}
                            />
                          </Field>
                          <Field label="Crew / gang" htmlFor="wl-gang" error={errors.gang}>
                            <select
                              id="wl-gang"
                              className={`input select ${form.gang ? '' : 'is-placeholder'}`}
                              value={form.gang}
                              onChange={(e) => {
                                set('gang', e.target.value);
                                setPrefillNote(null);
                              }}
                              aria-invalid={!!errors.gang}
                            >
                              <option value="">Choose your crew</option>
                              <option value="Independent / Undecided">Independent / Undecided</option>
                              {GANGS.map((g) => (
                                <option key={g.id} value={g.name}>
                                  {g.name} — {g.turf}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <Field label="Dream job" htmlFor="wl-job" error={errors.dreamJob}>
                            <select
                              id="wl-job"
                              className={`input select ${form.dreamJob ? '' : 'is-placeholder'}`}
                              value={form.dreamJob}
                              onChange={(e) => {
                                set('dreamJob', e.target.value);
                                setPrefillNote(null);
                              }}
                              aria-invalid={!!errors.dreamJob}
                            >
                              <option value="">Pick a hustle</option>
                              <option value="Not sure yet">Not sure yet — show me around first</option>
                              {JOBS.map((j) => (
                                <option key={j.id} value={j.title}>
                                  {j.title} — {j.category}
                                </option>
                              ))}
                            </select>
                          </Field>
                          <div className="field field--note">
                            <span className="field__label">How’s life in Colombo?</span>
                            <p className="field__hint">
                              Where does your character live, what do they drive, who do they owe money to? Two or three
                              sentences is plenty.
                            </p>
                          </div>
                        </div>

                        <Field
                          label="Character backstory"
                          htmlFor="wl-backstory"
                          error={errors.backstory}
                          hint={`${backstoryLen}/1000 characters • 80 minimum`}
                        >
                          <textarea
                            id="wl-backstory"
                            className="input textarea"
                            rows={6}
                            maxLength={1000}
                            placeholder="Kavi grew up in Wellawatte watching night-shift taxis roll past his father’s tea kade..."
                            value={form.backstory}
                            onChange={(e) => set('backstory', e.target.value)}
                            aria-invalid={!!errors.backstory}
                          />
                        </Field>
                      </>
                    )}

                    {step === 2 && (
                      <>
                        <h3 className="wl-form-title">
                          <span>03</span> Playstyle
                        </h3>
                        <p className="wl-form-sub">
                          Help us place you with the right people — and make sure everyone is here for the same
                          reason: good roleplay.
                        </p>

                        <div className="field">
                          <span className="field__label" id="wl-exp-label">
                            RP experience<span className="field__req" aria-hidden="true">*</span>
                          </span>
                          <div className="exp-grid" role="group" aria-labelledby="wl-exp-label">
                            {EXPERIENCE_LEVELS.map((x) => (
                              <button
                                key={x.id}
                                type="button"
                                className={`exp-card ${form.experience === x.id ? 'is-active' : ''}`}
                                aria-pressed={form.experience === x.id}
                                onClick={() => set('experience', x.id)}
                              >
                                <b>{x.label}</b>
                                <span>{x.desc}</span>
                              </button>
                            ))}
                          </div>
                          {errors.experience && (
                            <p className="field__error" role="alert">
                              {errors.experience}
                            </p>
                          )}
                        </div>

                        <div className="field-grid">
                          <Field label="Hours per week" error={errors.hoursPerWeek}>
                            <div className="seg seg--wrap" role="group" aria-label="Hours per week">
                              {HOURS_OPTIONS.map((h) => (
                                <button
                                  key={h}
                                  type="button"
                                  className={`seg__btn ${form.hoursPerWeek === h ? 'is-active' : ''}`}
                                  aria-pressed={form.hoursPerWeek === h}
                                  onClick={() => set('hoursPerWeek', h)}
                                >
                                  {h}
                                </button>
                              ))}
                            </div>
                          </Field>
                          <Field label="Do you have a mic?" error={errors.hasMic}>
                            <div className="seg seg--wrap" role="group" aria-label="Do you have a mic?">
                              {MIC_OPTIONS.map((m) => (
                                <button
                                  key={m}
                                  type="button"
                                  className={`seg__btn ${form.hasMic === m ? 'is-active' : ''}`}
                                  aria-pressed={form.hasMic === m}
                                  onClick={() => set('hasMic', m)}
                                >
                                  {m}
                                </button>
                              ))}
                            </div>
                          </Field>
                        </div>

                        <Field
                          label="Why do you want to join Koombiyo City?"
                          htmlFor="wl-why"
                          error={errors.whyJoin}
                          hint={`${whyLen}/300 characters • 40 minimum`}
                        >
                          <textarea
                            id="wl-why"
                            className="input textarea"
                            rows={4}
                            maxLength={300}
                            placeholder="I want to run a night taxi and build a crew from Dehiwala..."
                            value={form.whyJoin}
                            onChange={(e) => set('whyJoin', e.target.value)}
                            aria-invalid={!!errors.whyJoin}
                          />
                        </Field>

                        <div className="checks">
                          <label className={`check ${errors.rulesAgreed ? 'has-error' : ''}`}>
                            <input
                              type="checkbox"
                              checked={form.rulesAgreed}
                              onChange={(e) => set('rulesAgreed', e.target.checked)}
                              aria-invalid={!!errors.rulesAgreed}
                            />
                            <span className="check__box" aria-hidden="true" />
                            <span className="check__text">
                              I have read and agree to the <b>House Rules</b> — stay in character, no RDM/VDM, no
                              metagaming, no cheats.
                            </span>
                          </label>
                          {errors.rulesAgreed && (
                            <p className="field__error" role="alert">
                              {errors.rulesAgreed}
                            </p>
                          )}

                          <label className={`check ${errors.originalAgreed ? 'has-error' : ''}`}>
                            <input
                              type="checkbox"
                              checked={form.originalAgreed}
                              onChange={(e) => set('originalAgreed', e.target.checked)}
                              aria-invalid={!!errors.originalAgreed}
                            />
                            <span className="check__box" aria-hidden="true" />
                            <span className="check__text">
                              I confirm this application is my own work and everything above is true.
                            </span>
                          </label>
                          {errors.originalAgreed && (
                            <p className="field__error" role="alert">
                              {errors.originalAgreed}
                            </p>
                          )}
                        </div>
                      </>
                    )}

                    {step === 3 && (
                      <>
                        <h3 className="wl-form-title">
                          <span>04</span> Review &amp; Send
                        </h3>
                        <p className="wl-form-sub">
                          One last look before the city hears your name. Use Edit to change any section.
                        </p>

                        <div className="review-grid">
                          <div className="review-block">
                            <div className="review-block__head">
                              <h4>Identity</h4>
                              <button type="button" className="review-edit" onClick={() => goToStep(0)}>
                                <Edit3 size={13} aria-hidden="true" /> Edit
                              </button>
                            </div>
                            <dl>
                              <div>
                                <dt>Name</dt>
                                <dd>{form.fullName}</dd>
                              </div>
                              <div>
                                <dt>Age</dt>
                                <dd>{form.age}</dd>
                              </div>
                              <div>
                                <dt>Country</dt>
                                <dd>{form.country}</dd>
                              </div>
                              <div>
                                <dt>Discord</dt>
                                <dd>{form.discord}</dd>
                              </div>
                              <div>
                                <dt>Minecraft</dt>
                                <dd>
                                  {form.minecraft} <span className="review-tag">{form.edition}</span>
                                </dd>
                              </div>
                            </dl>
                          </div>

                          <div className="review-block">
                            <div className="review-block__head">
                              <h4>Character</h4>
                              <button type="button" className="review-edit" onClick={() => goToStep(1)}>
                                <Edit3 size={13} aria-hidden="true" /> Edit
                              </button>
                            </div>
                            <dl>
                              <div>
                                <dt>Archetype</dt>
                                <dd>{form.archetype}</dd>
                              </div>
                              <div>
                                <dt>Character name</dt>
                                <dd>{form.characterName}</dd>
                              </div>
                              <div>
                                <dt>Crew</dt>
                                <dd>{form.gang}</dd>
                              </div>
                              <div>
                                <dt>Dream job</dt>
                                <dd>{form.dreamJob}</dd>
                              </div>
                            </dl>
                            <div className="review-story">
                              <span>Backstory</span>
                              <p>{form.backstory}</p>
                            </div>
                          </div>

                          <div className="review-block">
                            <div className="review-block__head">
                              <h4>Playstyle</h4>
                              <button type="button" className="review-edit" onClick={() => goToStep(2)}>
                                <Edit3 size={13} aria-hidden="true" /> Edit
                              </button>
                            </div>
                            <dl>
                              <div>
                                <dt>Experience</dt>
                                <dd>{form.experience}</dd>
                              </div>
                              <div>
                                <dt>Hours / week</dt>
                                <dd>{form.hoursPerWeek}</dd>
                              </div>
                              <div>
                                <dt>Mic</dt>
                                <dd>{form.hasMic}</dd>
                              </div>
                            </dl>
                            <div className="review-story">
                              <span>Why join</span>
                              <p>{form.whyJoin}</p>
                            </div>
                          </div>
                        </div>

                        <div className="review-note">
                          <Sparkles size={15} aria-hidden="true" />
                          <span>
                            By submitting, you agree to staff reviewing these details. In this demo build your
                            application is stored locally in this browser and can be reviewed in the Staff Panel.
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="wl-foot">
                    <div className="wl-foot__left">
                      {step > 0 ? (
                        <PixelButton variant="dark" icon={false} onClick={handleBack}>
                          Back
                        </PixelButton>
                      ) : (
                        <span className="wl-foot__save">
                          {savedAt ? 'Draft saved on this device' : 'Draft autosaves as you type'}
                        </span>
                      )}
                    </div>
                    <div className="wl-foot__right">
                      <span className="wl-foot__step">
                        STEP {step + 1} / {STEPS.length}
                      </span>
                      {step < 3 ? (
                        <PixelButton key="wl-next" onClick={handleNext}>
                          Continue
                        </PixelButton>
                      ) : (
                        <PixelButton
                          key="wl-submit"
                          variant="red"
                          size="lg"
                          icon={false}
                          type="button"
                          className="wl-submit"
                          onClick={() => handleSubmit()}
                        >
                          <Send size={16} aria-hidden="true" /> &nbsp;Submit Application
                        </PixelButton>
                      )}
                    </div>
                  </div>
                </form>
              )}
            </div>
          </Reveal>

          <div className="wl-side">
            <Reveal delay={100}>
              <aside className="wl-rules">
                <p className="pixel-tag">HOUSE RULES</p>
                <h3 className="wl-rules__title">READ BEFORE YOU APPLY</h3>
                <ul>
                  {WHITELIST_RULES.map((rule) => (
                    <li key={rule}>
                      <PixelIcon name="emerald" size={16} />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
                <p className="wl-rules__note">
                  Break them and you’ll be talking to staff a lot sooner than you think. We want stories, not chaos.
                </p>
              </aside>
            </Reveal>

            <Reveal delay={180}>
              <aside className="wl-tracker" ref={trackerRef}>
                <p className="pixel-tag">TRACK APPLICATION</p>
                <h3 className="wl-rules__title">CHECK YOUR STATUS</h3>
                <div className="wl-tracker__row">
                  <input
                    className="input"
                    type="text"
                    placeholder="KC-XXXXXX"
                    aria-label="Application reference ID"
                    value={trackRef}
                    onChange={(e) => setTrackRef(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        checkStatus(trackRef);
                      }
                    }}
                    maxLength={12}
                    spellCheck={false}
                  />
                  <PixelButton variant="red" size="sm" icon={false} onClick={() => checkStatus(trackRef)}>
                    Check
                  </PixelButton>
                </div>

                {trackError && (
                  <p className="wl-tracker__error" role="alert">
                    <XCircle size={15} aria-hidden="true" /> {trackError}
                  </p>
                )}

                {trackResult && (
                  <div className={`track-card track-card--${STATUS_TONE[trackResult.status]}`} aria-live="polite">
                    <div className="track-card__top">
                      <b>{trackResult.id}</b>
                      <span className={`status-badge status-badge--${trackResult.status}`}>
                        {STATUS_LABELS[trackResult.status]}
                      </span>
                    </div>
                    <p className="track-card__who">
                      {trackResult.characterName} — {trackResult.archetype}
                    </p>
                    <p className="track-card__meta">
                      Submitted {formatDate(trackResult.createdAt)} • {trackResult.gang}
                    </p>
                    <p className="track-card__msg">{STATUS_MESSAGE[trackResult.status]}</p>
                  </div>
                )}

                {myRefs.length > 0 && (
                  <div className="wl-tracker__refs">
                    <span>Your applications on this device</span>
                    <div>
                      {myRefs.map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={`ref-chip ${trackResult?.id === r ? 'is-active' : ''}`}
                          onClick={() => checkStatus(r)}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
