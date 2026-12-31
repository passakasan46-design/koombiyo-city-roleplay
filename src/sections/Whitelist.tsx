import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  CheckCircle2,
  Clock3,
  Copy,
  Edit3,
  FileText,
  Loader2,
  MapPin,
  Send,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  COUNTRIES,
  EXPERIENCE_LEVELS,
  GANGS,
  JOBS,
  MIC_OPTIONS,
  WHITELIST_RULES,
  type JobCategory,
} from '../data/content';
import {
  clearDraft,
  EMPTY_FORM,
  getJob,
  getMyRefs,
  HOURS_OPTIONS,
  isFormDirty,
  loadDraft,
  questionsForJob,
  saveDraft,
  STATUS_LABELS,
  type AppForm,
  type AppStatus,
  type Application,
  type Draft,
} from '../lib/applications';
import { findApplication, myApplications, submitApplication } from '../lib/data';
import { useAuth } from '../lib/auth';
import { copyText, toast } from '../lib/toast';
import { GoogleButton } from '../components/GoogleButton';
import { JobIcon } from '../components/JobIcon';
import { PixelButton } from '../components/PixelButton';
import { PixelIcon } from '../components/PixelIcon';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';

export interface Prefill {
  jobId?: string;
  gang?: string;
  ts: number;
}

const STEPS = [
  { title: 'Identity', sub: 'Who you are' },
  { title: 'Character', sub: 'Who you play' },
  { title: 'Job Application', sub: 'Apply to a job' },
  { title: 'Playstyle', sub: 'How you RP' },
  { title: 'Review', sub: 'Send it' },
];

const JOB_STEP = 2;
const REVIEW_STEP = STEPS.length - 1;

const CAT_CLASS: Record<JobCategory, string> = {
  Legal: 'legal',
  Emergency: 'emergency',
  Illegal: 'illegal',
};

const JOB_GROUPS: { category: JobCategory; label: string }[] = [
  { category: 'Legal', label: 'Legal Jobs' },
  { category: 'Emergency', label: 'Emergency Jobs' },
  { category: 'Illegal', label: 'Illegal Jobs' },
];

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

type FormErrors = Record<string, string>;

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
    if (f.characterName.trim().length < 2) e.characterName = 'Give your character a name.';
    if (!f.gang) e.gang = 'Choose a crew — or pick Independent.';
    const len = f.backstory.trim().length;
    if (len < 80) e.backstory = `Tell us a bit more — ${len}/80 characters minimum.`;
    else if (len > 1000) e.backstory = 'Keep it under 1,000 characters.';
  }
  if (s === JOB_STEP) {
    const job = getJob(f.jobId);
    if (!job) {
      e.jobId = 'Pick the job you are applying for.';
    } else {
      for (const q of questionsForJob(job)) {
        const len = (f.jobAnswers[q.id] ?? '').trim().length;
        if (len < q.min) e[`q:${q.id}`] = `Write at least ${q.min} characters — ${len}/${q.min} so far.`;
        else if (len > q.max) e[`q:${q.id}`] = `Keep this answer under ${q.max} characters.`;
      }
    }
  }
  if (s === 3) {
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
  const { cloud, ready: authReady, user, busy: authBusy, signIn } = useAuth();

  const [initialDraft] = useState<Draft | null>(() => loadDraft());
  const [form, setForm] = useState<AppForm>(() => initialDraft?.form ?? EMPTY_FORM);
  const [step, setStep] = useState<number>(() => initialDraft?.step ?? 0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [restored, setRestored] = useState<boolean>(() => !!initialDraft && isFormDirty(initialDraft.form));
  const [submitted, setSubmitted] = useState<Application | null>(null);
  const [prefillNote, setPrefillNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [trackRef, setTrackRef] = useState('');
  const [trackResult, setTrackResult] = useState<Application | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);
  const [myRefs, setMyRefs] = useState<string[]>(() => getMyRefs());
  const [cloudRefs, setCloudRefs] = useState<string[]>([]);

  const formTopRef = useRef<HTMLDivElement>(null);
  const trackerRef = useRef<HTMLDivElement>(null);
  const signInRef = useRef<HTMLDivElement>(null);

  const job = getJob(form.jobId);
  const questions = useMemo(() => questionsForJob(job), [job]);

  // Draft autosave
  useEffect(() => {
    if (!isFormDirty(form)) return;
    const t = window.setTimeout(() => {
      saveDraft({ form, step, savedAt: Date.now() });
      setSavedAt(Date.now());
    }, 450);
    return () => window.clearTimeout(t);
  }, [form, step]);

  // Prefill the applicant name from their Google account
  useEffect(() => {
    if (!user) return;
    setForm((f) => (f.fullName.trim() ? f : { ...f, fullName: user.name || f.fullName }));
  }, [user]);

  // Applications tied to the signed-in Google account
  useEffect(() => {
    if (!cloud || !user) {
      setCloudRefs([]);
      return;
    }
    let dead = false;
    myApplications(user)
      .then((list) => {
        if (!dead) setCloudRefs(list.map((a) => a.id));
      })
      .catch(() => {
        // tracker refs are a convenience — ignore lookup failures
      });
    return () => {
      dead = true;
    };
  }, [cloud, user, submitted]);

  // Prefill from Jobs / Gangs sections
  useEffect(() => {
    if (!prefill) return;
    const preJob = prefill.jobId ? getJob(prefill.jobId) : undefined;
    if (!preJob && !prefill.gang) return;
    setForm((f) => ({
      ...f,
      ...(preJob ? { jobId: preJob.id, jobAnswers: {} } : {}),
      ...(prefill.gang ? { gang: prefill.gang } : {}),
    }));
    setSubmitted(null);
    setErrors({});
    if (preJob) {
      setStep(JOB_STEP);
      setPrefillNote(`Job application selected: ${preJob.title}${preJob.dept ? ` — ${preJob.dept.name}` : ''}`);
    } else if (prefill.gang) {
      setStep(1);
      setPrefillNote(`Crew prefilled: ${prefill.gang}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill?.ts]);

  const set = <K extends keyof AppForm>(key: K, value: AppForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      const k = key as string;
      if (!e[k]) return e;
      const next = { ...e };
      delete next[k];
      return next;
    });
  };

  const setAnswer = (qid: string, value: string) => {
    setForm((f) => ({ ...f, jobAnswers: { ...f.jobAnswers, [qid]: value } }));
    setErrors((e) => {
      const k = `q:${qid}`;
      if (!e[k]) return e;
      const next = { ...e };
      delete next[k];
      return next;
    });
  };

  const pickJob = (id: string) => {
    if (form.jobId === id) return;
    setForm((f) => ({ ...f, jobId: id, jobAnswers: {} }));
    setErrors((e) => {
      const next: FormErrors = {};
      for (const [k, v] of Object.entries(e)) {
        if (!k.startsWith('q:') && k !== 'jobId') next[k] = v;
      }
      return next;
    });
    setPrefillNote(null);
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
    goToStep(Math.min(REVIEW_STEP, step + 1));
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  };

  const checkStatus = async (rawRef: string) => {
    const key = rawRef.trim().toUpperCase();
    setTrackRef(key);
    if (!key) {
      setTrackError('Enter your reference ID (e.g. KC-XXXXXX).');
      setTrackResult(null);
      return;
    }
    setTracking(true);
    setTrackError(null);
    try {
      const app = await findApplication(key);
      if (!app) {
        setTrackError(`No application found for ${key}. Check the ID and try again.`);
        setTrackResult(null);
      } else {
        setTrackResult(app);
      }
    } catch {
      setTrackError('Could not check the status right now. Try again in a moment.');
      setTrackResult(null);
    } finally {
      setTracking(false);
    }
  };

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (submitting) return;
    if (step < REVIEW_STEP) {
      handleNext();
      return;
    }
    for (let s = 0; s < REVIEW_STEP; s++) {
      const stepErrors = validateStep(s, form);
      if (Object.keys(stepErrors).length) {
        setErrors(stepErrors);
        setStep(s);
        toast('Some answers still need attention before submitting.', 'error');
        scrollToFormTop();
        return;
      }
    }
    if (cloud && !user) {
      toast('Sign in with Google to send your application.', 'info');
      signInRef.current?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center',
      });
      return;
    }

    setSubmitting(true);
    try {
      const app = await submitApplication(form, user);
      clearDraft();
      setSubmitted(app);
      setSavedAt(null);
      setRestored(false);
      setPrefillNote(null);
      setForm(EMPTY_FORM);
      setStep(0);
      setErrors({});
      if (cloud && user) setCloudRefs((prev) => [app.id, ...prev.filter((r) => r !== app.id)]);
      else setMyRefs(getMyRefs());
      void checkStatus(app.id);
      toast(`Application ${app.id} submitted!`, 'success');
      scrollToFormTop();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not submit right now. Try again.', 'error');
    } finally {
      setSubmitting(false);
    }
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
  const refList = cloud ? cloudRefs : myRefs;

  const signInBanner = cloud && authReady && !user && (
    <div className="wl-banner wl-banner--signin" ref={signInRef}>
      <span className="wl-banner__text">
        <ShieldCheck size={17} aria-hidden="true" />
        <span>
          <b>Sign in with Google to apply.</b> Your application is sent to the Koombiyo City staff queue and linked
          to your account so you can track it from any device.
        </span>
      </span>
      <GoogleButton size="sm" onClick={() => void signIn()} busy={authBusy}>
        Sign in with Google
      </GoogleButton>
    </div>
  );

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
            lead="Whitelisting keeps Koombiyo City serious. Fill in five short steps — who you are, your character, then a job application for the career you want — and staff will review everything. Free to apply; all you need is a Java Edition account and a story."
            right={
              <div className="wl-note">
                <PixelIcon name="book" size={34} />
                <div>
                  <b>Reviewed by humans</b>
                  <span>Usually within 48 hours. Effort in your backstory and job answers goes a long way.</span>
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
                    Thanks, <b>{submitted.characterName || submitted.fullName}</b>. Your application
                    {submitted.jobTitle ? (
                      <>
                        {' '}
                        for <b>{submitted.jobTitle}</b>
                      </>
                    ) : null}{' '}
                    is in the queue for staff review. Save your reference ID — you’ll need it to track the status.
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
                    {cloud
                      ? 'Your application is saved to the Koombiyo City staff queue. Staff review it in the staff console — most answers arrive within 48 hours.'
                      : 'Demo note: this build is running without a cloud backend, so your application is stored in this browser only. The Staff Panel can review it here.'}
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

                  {signInBanner}

                  <ol className="wl-steps wl-steps--five" aria-label="Application steps">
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
                            hint="Java Edition 1.20.1 • 3–16 characters: letters, numbers, underscores."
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
                          Every citizen has a story. Name your character, tell us who they run with and give us the
                          backstory staff will remember. Your job application comes next.
                        </p>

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

                    {step === JOB_STEP && (
                      <>
                        {prefillNote && job && (
                          <div className="wl-banner wl-banner--prefill">
                            <Sparkles size={15} aria-hidden="true" />
                            {prefillNote} — you can change it below any time.
                          </div>
                        )}
                        <h3 className="wl-form-title">
                          <span>03</span> Apply to a Job
                        </h3>
                        <p className="wl-form-sub">
                          Pick the career you are applying for. Official departments show their headquarters, rank
                          ladder and gear — and ask their own application questions. Every job has its own questions,
                          so read them carefully before you answer.
                        </p>

                        {JOB_GROUPS.map((group) => (
                          <div
                            key={group.category}
                            className={`jobpick jobpick--${CAT_CLASS[group.category]}`}
                            role="group"
                            aria-label={group.label}
                          >
                            <div className="jobpick__head">
                              <span className={`job-cat job-cat--${CAT_CLASS[group.category]}`}>{group.label}</span>
                              <span className="jobpick__count">
                                {JOBS.filter((j) => j.category === group.category).length} careers
                              </span>
                            </div>
                            <div className="jobpick__grid">
                              {JOBS.filter((j) => j.category === group.category).map((j) => {
                                const active = form.jobId === j.id;
                                return (
                                  <button
                                    key={j.id}
                                    type="button"
                                    className={`jobpick__btn jobpick__btn--${CAT_CLASS[j.category]} ${active ? 'is-active' : ''}`}
                                    aria-pressed={active}
                                    onClick={() => pickJob(j.id)}
                                  >
                                    <span className="jobpick__icon">
                                      <JobIcon name={j.icon} size={18} />
                                    </span>
                                    <span className="jobpick__name">{j.title}</span>
                                    {j.dept && (
                                      <span className="jobpick__official" title="Official department">
                                        <ShieldCheck size={13} aria-hidden="true" />
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                        {errors.jobId && (
                          <p className="field__error jobpick__error" role="alert">
                            {errors.jobId}
                          </p>
                        )}

                        {job ? (
                          <div className={`jobapply jobapply--${CAT_CLASS[job.category]}`}>
                            <div className="jobapply__head">
                              <span className="jobapply__icon">
                                <JobIcon name={job.icon} size={28} />
                              </span>
                              <div>
                                <p className="pixel-tag">{job.dept ? 'OFFICIAL JOB APPLICATION' : 'JOB APPLICATION'}</p>
                                <h4 className="jobapply__title">{job.title}</h4>
                                <div className="jobapply__chips">
                                  <span className={`job-cat job-cat--${CAT_CLASS[job.category]}`}>{job.category}</span>
                                  <span className={`job-chip ${job.dept ? 'job-chip--dept' : ''}`}>{job.level}</span>
                                  <span className="job-chip">{job.pay.split(' / ')[0]}</span>
                                </div>
                              </div>
                            </div>
                            <p className="jobapply__tagline">“{job.tagline}”</p>

                            {job.dept && (
                              <div className="jobapply__dept">
                                <div className="jobapply__dept-top">
                                  <b>
                                    <ShieldCheck size={16} aria-hidden="true" /> {job.dept.name}
                                  </b>
                                  <span>
                                    <MapPin size={13} aria-hidden="true" /> HQ — {job.dept.hq}
                                  </span>
                                </div>
                                <p className="jobapply__dept-about">{job.dept.about}</p>
                                <div className="jobapply__dept-cols">
                                  <div>
                                    <h5>Rank ladder</h5>
                                    <ol className="jobapply__ranks">
                                      {job.dept.ranks.map((r, i) => (
                                        <li key={r}>
                                          <span>{String(i + 1).padStart(2, '0')}</span>
                                          {r}
                                        </li>
                                      ))}
                                    </ol>
                                  </div>
                                  <div>
                                    <h5>What the department expects</h5>
                                    <ul className="jobapply__list">
                                      {job.dept.requirements.map((r) => (
                                        <li key={r}>
                                          <PixelIcon name="emerald" size={12} />
                                          {r}
                                        </li>
                                      ))}
                                    </ul>
                                    <h5>Gear issued</h5>
                                    <ul className="jobapply__gear">
                                      {job.dept.gear.map((g) => (
                                        <li key={g}>{g}</li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="jobapply__qs">
                              <h5 className="jobapply__qs-title">
                                {job.dept ? `${job.dept.name} — application questions` : `${job.title} — application questions`}
                              </h5>
                              {questions.map((q, qi) => {
                                const val = form.jobAnswers[q.id] ?? '';
                                const len = val.trim().length;
                                const err = errors[`q:${q.id}`];
                                return (
                                  <div key={q.id} className={`field jobapply__q ${err ? 'has-error' : ''}`}>
                                    <label className="field__label" htmlFor={`wl-q-${q.id}`}>
                                      <span className="jobapply__qnum">Q{qi + 1}</span> {q.q}
                                      <span className="field__req" aria-hidden="true">*</span>
                                    </label>
                                    <textarea
                                      id={`wl-q-${q.id}`}
                                      className="input textarea"
                                      rows={q.rows ?? 4}
                                      maxLength={q.max}
                                      placeholder={q.hint}
                                      value={val}
                                      onChange={(e) => setAnswer(q.id, e.target.value)}
                                      aria-invalid={!!err}
                                    />
                                    {err ? (
                                      <p className="field__error" role="alert">
                                        {err}
                                      </p>
                                    ) : (
                                      <p className="field__hint">{q.hint}</p>
                                    )}
                                    <p className={`field__count ${len >= q.min ? 'is-ok' : ''}`}>
                                      {len}/{q.max} characters • {q.min} minimum
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div className="jobapply jobapply--empty">
                            <ShieldCheck size={26} aria-hidden="true" />
                            <p>Pick a job above to open its application questions.</p>
                          </div>
                        )}
                      </>
                    )}

                    {step === 3 && (
                      <>
                        <h3 className="wl-form-title">
                          <span>04</span> Playstyle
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

                    {step === REVIEW_STEP && (
                      <>
                        <h3 className="wl-form-title">
                          <span>05</span> Review &amp; Send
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
                                  {form.minecraft} <span className="review-tag">Java 1.20.1</span>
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
                                <dt>Character name</dt>
                                <dd>{form.characterName}</dd>
                              </div>
                              <div>
                                <dt>Crew</dt>
                                <dd>{form.gang}</dd>
                              </div>
                            </dl>
                            <div className="review-story">
                              <span>Backstory</span>
                              <p>{form.backstory}</p>
                            </div>
                          </div>

                          <div className="review-block review-block--wide">
                            <div className="review-block__head">
                              <h4>Job Application</h4>
                              <button type="button" className="review-edit" onClick={() => goToStep(JOB_STEP)}>
                                <Edit3 size={13} aria-hidden="true" /> Edit
                              </button>
                            </div>
                            <dl>
                              <div>
                                <dt>Job</dt>
                                <dd>{job?.title ?? '—'}</dd>
                              </div>
                              <div>
                                <dt>Category</dt>
                                <dd>{job?.category ?? '—'}</dd>
                              </div>
                              {job?.dept && (
                                <div>
                                  <dt>Department</dt>
                                  <dd>
                                    {job.dept.name} <span className="review-tag">Official</span>
                                  </dd>
                                </div>
                              )}
                            </dl>
                            {job &&
                              questions.map((q) => (
                                <div className="review-story" key={q.id}>
                                  <span>{q.q}</span>
                                  <p>{form.jobAnswers[q.id] ?? '—'}</p>
                                </div>
                              ))}
                          </div>

                          <div className="review-block review-block--wide">
                            <div className="review-block__head">
                              <h4>Playstyle</h4>
                              <button type="button" className="review-edit" onClick={() => goToStep(3)}>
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
                            {cloud
                              ? `By submitting, your application goes straight to the Koombiyo City staff queue${
                                  user ? ` from ${user.email}` : ''
                                }. Staff review it in the staff console — most answers arrive within 48 hours.`
                              : 'By submitting, you agree to staff reviewing these details. This build is running in local demo mode, so your application is stored in this browser only and can be reviewed in the Staff Panel.'}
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
                      {step < REVIEW_STEP ? (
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
                          onClick={() => void handleSubmit()}
                          disabled={submitting}
                        >
                          {submitting ? (
                            <>
                              <Loader2 size={16} className="spin" aria-hidden="true" /> &nbsp;Sending…
                            </>
                          ) : (
                            <>
                              <Send size={16} aria-hidden="true" /> &nbsp;Submit Application
                            </>
                          )}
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
                        void checkStatus(trackRef);
                      }
                    }}
                    maxLength={12}
                    spellCheck={false}
                  />
                  <PixelButton variant="red" size="sm" icon={false} disabled={tracking} onClick={() => void checkStatus(trackRef)}>
                    {tracking ? 'Checking…' : 'Check'}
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
                      {trackResult.characterName} — {trackResult.jobTitle || getJob(trackResult.jobId)?.title || 'Citizen'}
                    </p>
                    <p className="track-card__meta">
                      Submitted {formatDate(trackResult.createdAt)} • {trackResult.gang}
                    </p>
                    <p className="track-card__msg">{STATUS_MESSAGE[trackResult.status]}</p>
                  </div>
                )}

                {refList.length > 0 && (
                  <div className="wl-tracker__refs">
                    <span>{cloud ? 'Your applications on this account' : 'Your applications on this device'}</span>
                    <div>
                      {refList.map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={`ref-chip ${trackResult?.id === r ? 'is-active' : ''}`}
                          onClick={() => void checkStatus(r)}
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
