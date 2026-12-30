import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { SERVER } from '../config';
import { copyText, toast } from '../lib/toast';

export function CopyIP({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  const onCopy = async () => {
    const ok = await copyText(SERVER.ip);
    if (ok) {
      setCopied(true);
      toast('Server IP copied — see you in Colombo!', 'success');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } else {
      toast('Copy blocked by the browser — select the address and copy it manually.', 'error');
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        className={`ip-chip ${copied ? 'is-copied' : ''}`}
        onClick={onCopy}
        aria-label={`Copy server IP ${SERVER.ip}`}
        title="Copy server IP"
      >
        <span className="ip-chip__dot" aria-hidden="true" />
        <span className="ip-chip__ip">{SERVER.ip}</span>
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      </button>
    );
  }

  return (
    <div className={`ip-widget ${copied ? 'is-copied' : ''}`}>
      <div className="ip-widget__main">
        <span className="ip-widget__label">
          <span className="ip-widget__dot" aria-hidden="true" />
          Server Address
        </span>
        <strong className="ip-widget__ip">{SERVER.ip}</strong>
      </div>
      <button type="button" className="px-btn px-btn--red px-btn--sm ip-widget__btn" onClick={onCopy}>
        <span className="px-btn__label">
          {copied ? 'COPIED!' : 'COPY IP'}
        </span>
        {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      </button>
      <div className="ip-widget__meta">
        <span>Bedrock Port <b>{SERVER.bedrockPort}</b></span>
        <span className="ip-widget__sep" aria-hidden="true">/</span>
        <span>{SERVER.version}</span>
      </div>
    </div>
  );
}
