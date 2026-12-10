import { Link } from 'react-router-dom';
import { site } from '@/config/site';
import styles from './SiteHeader.module.css';

/**
 * Official VREC emblem (vector SVG from VREC_Logo01.avif) paired with the company wordmark.
 */
export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" className={styles.wordmark} aria-label={`${site.name} — home`} onClick={onClick} data-cursor-label="Home">
      <span className={styles.logoBadge} aria-hidden="true">
        <img
          src="/images/VREC_Logo01.svg"
          width={384}
          height={210}
          alt=""
          className={styles.logoImg}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </span>
      <span className={styles.wordmarkText}>{site.name}</span>
    </Link>
  );
}
