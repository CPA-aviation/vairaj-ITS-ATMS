import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { usePage } from '@/lib/meta/usePage';
import styles from './NotFoundPage.module.css';

/** 404 — also shown for navigation routes whose pages are not built yet. */
export default function NotFoundPage() {
  usePage({ noindex: true });

  return (
    <section className={styles.page} data-surface="graphite" aria-labelledby="nf-title">
      <Container>
        <p className="t-index">404</p>
        <h1 id="nf-title" className={`t-display-l ${styles.title}`}>
          Page not <em className="t-editorial t-highlight">found</em>.
        </h1>
        <p className="t-lead">The page you are looking for is not available.</p>
        <div className={styles.actions}>
          <Button to="/" variant="secondary">
            Back to home
          </Button>
        </div>
      </Container>
    </section>
  );
}
