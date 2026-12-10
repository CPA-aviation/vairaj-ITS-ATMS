/**
 * Enquiry submission — the ONE place to connect a backend.
 *
 * No submission service exists in this project yet. Until one is configured,
 * `submitEnquiry` throws `EnquiryNotConfiguredError` and the form tells the
 * visitor plainly that nothing was sent. It never reports a fake success.
 *
 * To connect: set VITE_ENQUIRY_ENDPOINT (see .env.example) to an HTTPS
 * endpoint that accepts a JSON POST of `EnquiryPayload` and returns 2xx on
 * success. The request carries an `Idempotency-Key` header so the backend can
 * ignore accidental repeats.
 */

export type EnquiryPayload = {
  fullName: string;
  email: string;
  company: string;
  service: string; // option value (slug)
  serviceLabel: string; // human-readable label
  details: string;
  /** Page the enquiry was sent from. */
  source: string;
  /** Reused for retries of the same submitted content. */
  idempotencyKey: string;
};

type EnquiryDraft = Omit<EnquiryPayload, 'idempotencyKey'>;

/** Snapshot at submit time, not on each edit. Editing and reverting is still a retry. */
export function prepareEnquiry(draft: EnquiryDraft, previous: EnquiryPayload | null): EnquiryPayload {
  // A hash change on Home is not a new enquiry. Keep the original source
  // along with the key so an unchanged retry sends exactly the same body.
  if (previous && (Object.keys(draft) as (keyof EnquiryDraft)[]).every((key) => key === 'source' || draft[key] === previous[key])) {
    return previous;
  }
  const idempotencyKey = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return { ...draft, idempotencyKey };
}

export class EnquiryNotConfiguredError extends Error {
  constructor() {
    super('Enquiry submission endpoint is not configured.');
    this.name = 'EnquiryNotConfiguredError';
  }
}

export class EnquiryRequestError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'EnquiryRequestError';
  }
}

export const ENQUIRY_TIMEOUT_MS = 15_000;

export class EnquiryTimeoutError extends EnquiryRequestError {
  constructor() {
    super('The request timed out. Your enquiry may already have been received.');
    this.name = 'EnquiryTimeoutError';
  }
}

export function enquiryEndpoint(): string | undefined {
  const value = import.meta.env.VITE_ENQUIRY_ENDPOINT;
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export function isEnquiryConfigured(): boolean {
  return Boolean(enquiryEndpoint());
}

export async function submitEnquiry(payload: EnquiryPayload, { signal }: { signal?: AbortSignal } = {}): Promise<void> {
  const endpoint = enquiryEndpoint();
  if (!endpoint) throw new EnquiryNotConfiguredError();

  signal?.throwIfAborted();
  const request = new AbortController();
  const cancel = () => request.abort(signal?.reason);
  signal?.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(() => request.abort(new EnquiryTimeoutError()), ENQUIRY_TIMEOUT_MS);
  try {
    // Settle at the deadline even if the transport is slow to observe its abort.
    const interrupted = new Promise<never>((_, reject) => {
      request.signal.addEventListener('abort', () => reject(request.signal.reason), { once: true });
    });
    const response = await Promise.race([
      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'Idempotency-Key': payload.idempotencyKey,
        },
        body: JSON.stringify(payload),
        signal: request.signal,
      }),
      interrupted,
    ]);
    if (!response.ok) {
      throw new EnquiryRequestError(`The server returned status ${response.status}.`, response.status);
    }
  } catch (err) {
    if (request.signal.aborted) throw request.signal.reason;
    if (err instanceof EnquiryRequestError) throw err;
    throw new EnquiryRequestError('A network error interrupted the request. Your enquiry may already have been received.');
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', cancel);
  }
}

/** Plain-text version of an enquiry (used by "Copy enquiry"). */
export function formatEnquiry(p: Pick<EnquiryPayload, 'fullName' | 'email' | 'company' | 'serviceLabel' | 'details'>) {
  return [
    `Name: ${p.fullName}`,
    `Email: ${p.email}`,
    p.company ? `Company: ${p.company}` : null,
    `Service: ${p.serviceLabel}`,
    '',
    p.details,
  ]
    .filter((l) => l !== null)
    .join('\n');
}
