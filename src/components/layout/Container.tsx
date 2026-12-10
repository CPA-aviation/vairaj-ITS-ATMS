import type { ElementType, ReactNode, HTMLAttributes } from 'react';

type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  /** Full-bleed: ignore max-width and page margins (cinematic media). */
  bleed?: boolean;
  children?: ReactNode;
};

/** Page-width frame with fluid margins. */
export function Container({ as: Tag = 'div', bleed = false, className, children, ...rest }: ContainerProps) {
  const classes = ['l-container', bleed && 'l-bleed', className].filter(Boolean).join(' ');
  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
