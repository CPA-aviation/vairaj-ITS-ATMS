import type { ImgHTMLAttributes } from 'react';
import type { ImageAsset } from '@/config/images';

type PictureProps = {
  image: ImageAsset;
  sizes: string;
  /** Override the registry alt text ('' for decorative). */
  alt?: string;
  /** Above-the-fold images load eagerly with high priority. */
  priority?: boolean;
  className?: string;
  imgClassName?: string;
} & Pick<ImgHTMLAttributes<HTMLImageElement>, 'style'>;

/** Responsive AVIF/WebP picture with intrinsic size (no layout shift). */
export function Picture({ image, sizes, alt, priority = false, className, imgClassName, style }: PictureProps) {
  const set = (ext: string) => image.widths.map((w) => `${image.src}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={`${image.src}-${image.widths[1]}.webp`}
        width={image.width}
        height={image.height}
        alt={alt ?? image.alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={imgClassName}
        style={style}
      />
    </picture>
  );
}
