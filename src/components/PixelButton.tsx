import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { PixelIcon } from './PixelIcon';

type Variant = 'red' | 'dark' | 'gold' | 'green' | 'outline';

interface BaseProps {
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  icon?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined };
type ButtonAsAnchor = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & { href: string };

export type PixelButtonProps = ButtonAsButton | ButtonAsAnchor;

export function PixelButton(props: PixelButtonProps) {
  const { variant = 'red', size = 'md', icon = true, className = '', children, ...rest } = props;
  const cls = `px-btn px-btn--${variant} px-btn--${size} ${className}`.trim();
  const inner = (
    <>
      <span className="px-btn__label">{children}</span>
      {icon && <PixelIcon name="arrow" size={size === 'sm' ? 13 : 18} className="px-btn__arrow" />}
    </>
  );

  if (typeof (props as ButtonAsAnchor).href === 'string') {
    const anchorProps = props as ButtonAsAnchor;
    const anchorRest = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a href={anchorProps.href} className={cls} {...anchorRest}>
        {inner}
      </a>
    );
  }

  const { type, ...buttonRest } = rest as ButtonAsButton;
  return (
    <button type={type ?? 'button'} className={cls} {...buttonRest}>
      {inner}
    </button>
  );
}
