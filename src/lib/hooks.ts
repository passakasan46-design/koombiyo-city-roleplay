import { useEffect, useState } from 'react';
import type { CityEvent } from '../data/content';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface ColomboParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
  /** Colombo wall-clock time expressed as a UTC timestamp, for easy arithmetic. */
  pseudo: number;
}

export function colomboParts(now: Date = new Date()): ColomboParts {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  });
  const parts: Record<string, string> = {};
  for (const p of fmt.formatToParts(now)) {
    if (p.type !== 'literal') parts[p.type] = p.value;
  }
  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);
  const hour = Number(parts.hour) % 24;
  const minute = Number(parts.minute);
  const second = Number(parts.second);
  const weekday = Math.max(0, WEEKDAYS.indexOf(parts.weekday ?? 'Sun'));
  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    weekday,
    pseudo: Date.UTC(year, month - 1, day, hour, minute, second),
  };
}

export function formatColomboClock(parts: ColomboParts): string {
  const hh = String(parts.hour).padStart(2, '0');
  const mm = String(parts.minute).padStart(2, '0');
  const ss = String(parts.second).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export interface NextEventInfo {
  event: CityEvent;
  remainingMs: number;
}

export function nextEventInfo(events: CityEvent[], now: Date = new Date()): NextEventInfo {
  const cp = colomboParts(now);
  let best: NextEventInfo | null = null;
  for (const ev of events) {
    const [hh, mm] = ev.time.split(':').map(Number);
    let deltaDays = (ev.weekday - cp.weekday + 7) % 7;
    let target = Date.UTC(cp.year, cp.month - 1, cp.day + deltaDays, hh, mm, 0);
    if (target <= cp.pseudo) {
      deltaDays += 7;
      target = Date.UTC(cp.year, cp.month - 1, cp.day + deltaDays, hh, mm, 0);
    }
    const remainingMs = target - cp.pseudo;
    if (!best || remainingMs < best.remainingMs) best = { event: ev, remainingMs };
  }
  // events is never empty in practice; fall back to the first entry for safety.
  return best ?? { event: events[0], remainingMs: 0 };
}

export function useColomboClock(): ColomboParts {
  const [parts, setParts] = useState<ColomboParts>(() => colomboParts());
  useEffect(() => {
    const id = window.setInterval(() => setParts(colomboParts()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return parts;
}

export function useNextEvent(events: CityEvent[]): NextEventInfo {
  const [info, setInfo] = useState<NextEventInfo>(() => nextEventInfo(events));
  useEffect(() => {
    const id = window.setInterval(() => setInfo(nextEventInfo(events)), 1000);
    return () => window.clearInterval(id);
  }, [events]);
  return info;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function useBodyLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}
