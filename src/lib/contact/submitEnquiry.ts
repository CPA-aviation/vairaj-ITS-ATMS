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
  /** Unique per submission attempt — lets the backend drop duplicates. */
  idempotencyKey: string;
};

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

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Idempotency-Key': payload.idempotencyKey,
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new EnquiryRequestError('Network error — the enquiry could not be sent.');
  }

  if (!response.ok) {
    throw new EnquiryRequestError(`The server could not accept the enquiry (status ${response.status}).`, response.status);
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
