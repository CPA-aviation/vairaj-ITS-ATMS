import { useRef, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react';
import { Link } from 'react-router-dom';
import { useMagnetic } from '@/hooks/useMagnetic';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'inverse' | 'link';

type BaseProps = {
  variant?: ButtonVariant;
  size?: 'small' | 'default' | 'large';
  /** Show the trailing arrow (default true). */
  arrow?: boolean;
  /** Pull toward the pointer on desktop (see useMagnetic). */
  magnetic?: boolean;
  /** Label shown inside the custom cursor while hovering. */
  cursorLabel?: string;
  children: ReactNode;
  className?: string;
};

type AsLink = BaseProps & { to: string; external?: boolean; onClick?: () => void };
type AsButton = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined };

export type ButtonProps = AsLink | AsButton;

function Arrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/** Button / link with the shared wipe hover. Renders <Link>, <a> or <button>. */
export function Button(props: ButtonProps) {
  const {
    variant = 'secondary',
    size = 'default',
    arrow = true,
    magnetic = false,
    cursorLabel,
    children,
    className,
  } = props;
  const ref = useRef<HTMLElement>(null);
  useMagnetic(ref, { enabled: magnetic, strength: 0.28, innerSelector: `.${styles.inner}` });

  const classes = [styles.button, styles[variant], size !== 'default' && styles[size], className]
    .filter(Boolean)
    .join(' ');
  const content = (
    <span className={styles.inner}>
      <span>{children}</span>
      {arrow && <Arrow />}
    </span>
  );
  const data = cursorLabel ? { 'data-cursor-label': cursorLabel } : {};

  if (props.to !== undefined) {
    if (props.external) {
      return (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          className={classes}
          href={props.to}
          target="_blank"
          rel="noreferrer noopener"
          {...data}
        >
          {content}
        </a>
      );
    }
    return (
      <Link ref={ref as Ref<HTMLAnchorElement>} className={classes} to={props.to} onClick={props.onClick} {...data}>
        {content}
      </Link>
    );
  }

  const {
    variant: _v,
    size: _s,
    arrow: _a,
    magnetic: _m,
    cursorLabel: _cl,
    children: _c,
    className: _cn,
    to: _to,
    ...buttonProps
  } = props;
  return (
    <button ref={ref as Ref<HTMLButtonElement>} type="button" className={classes} {...data} {...buttonProps}>
      {content}
    </button>
  );
}
