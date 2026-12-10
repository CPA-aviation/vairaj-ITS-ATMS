import { Link } from 'react-router-dom';
import { site } from '@/config/site';
import styles from './SiteHeader.module.css';

/**
 * Typeset wordmark sourced from config/site.ts.
 * Replace with the official logo mark when supplied.
 */
export function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" className={styles.wordmark} aria-label={`${site.name} — home`} onClick={onClick} data-cursor-label="Home">
      {site.name}
    </Link>
  );
}
