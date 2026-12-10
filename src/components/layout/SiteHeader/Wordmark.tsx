import { Link } from 'react-router-dom';
import { site } from '@/config/site';
import { logoSrc } from '@/config/company';
import styles from './SiteHeader.module.css';

/** company.LOGO_SRC (e.g. '/logo.svg') replaces the emblem when set; same size and position. */
const LOGO = logoSrc() ?? '/images/VREC_Logo01.svg';

/**
 * Official VREC emblem (vector SVG from VREC_Logo01.avif) paired with the company wordmark.
 */
export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" className={styles.wordmark} aria-label={`${site.name} — home`} onClick={onClick} data-cursor-label="Home">
      <span className={styles.logoBadge} aria-hidden="true">
        <img
          src={LOGO}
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
