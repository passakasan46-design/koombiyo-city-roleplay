import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { TOAST_EVENT, type ToastDetail } from '../lib/toast';

interface Item extends ToastDetail {
  leaving?: boolean;
}

export function Toaster() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastDetail>).detail;
      if (!detail) return;
      setItems((prev) => [...prev.slice(-3), detail]);
      window.setTimeout(() => {
        setItems((prev) => prev.map((it) => (it.id === detail.id ? { ...it, leaving: true } : it)));
      }, 3000);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((it) => it.id !== detail.id));
      }, 3400);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  return (
    <div className="toaster" role="status" aria-live="polite">
      {items.map((it) => (
        <div key={it.id} className={`toast toast--${it.tone} ${it.leaving ? 'is-leaving' : ''}`}>
          {it.tone === 'success' ? (
            <CheckCircle2 size={18} aria-hidden="true" />
          ) : it.tone === 'error' ? (
            <AlertTriangle size={18} aria-hidden="true" />
          ) : (
            <Info size={18} aria-hidden="true" />
          )}
          <span>{it.message}</span>
        </div>
      ))}
    </div>
  );
}
