import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from 'react';
import styles from './Grid.module.css';

type GridProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  children?: ReactNode;
};

/** 4 / 8 / 12 column grid with fluid gutters. */
export function Grid({ as: Tag = 'div', className, children, ...rest }: GridProps) {
  return (
    <Tag className={['l-grid', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </Tag>
  );
}

/** Per-breakpoint values: m = mobile, t = tablet, l = laptop, d = desktop (≥1440). */
type Responsive = { m?: number; t?: number; l?: number; d?: number };

type GridItemProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  span?: Responsive;
  start?: Responsive;
  children?: ReactNode;
};

export function GridItem({ as: Tag = 'div', span = {}, start = {}, className, style, children, ...rest }: GridItemProps) {
  const vars: Record<string, number> = {};
  for (const key of ['m', 't', 'l', 'd'] as const) {
    if (span[key] !== undefined) vars[`--span-${key}`] = span[key]!;
    if (start[key] !== undefined) vars[`--start-${key}`] = start[key]!;
  }
  return (
    <Tag
      className={[styles.item, className].filter(Boolean).join(' ')}
      style={{ ...(vars as CSSProperties), ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
