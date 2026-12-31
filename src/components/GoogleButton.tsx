import type { ReactNode } from 'react';
import { GoogleG } from './GoogleG';

export function GoogleButton({
  children,
  onClick,
  disabled,
  busy,
  className = '',
  size = 'md',
  title,
}: {
  children?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  title?: string;
}) {
  return (
    <button
      type="button"
      className={`g-btn g-btn--${size} ${className}`}
      onClick={onClick}
      disabled={disabled || busy}
      title={title ?? (children ? undefined : 'Continue with Google')}
      aria-label={title}
    >
      <span className="g-btn__icon">
        <GoogleG size={size === 'sm' ? 15 : size === 'lg' ? 20 : 17} />
      </span>
      <span className="g-btn__label">{busy ? 'Opening Google…' : (children ?? 'Continue with Google')}</span>
    </button>
  );
}
