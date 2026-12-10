import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

// Exercise the real Vite module in memory. Never load a site config, .env, or real endpoint.
async function loadContact(endpoint) {
  const [bundle] = await build({
    configFile: false, envFile: false, logLevel: 'silent',
    define: { 'import.meta.env.VITE_ENQUIRY_ENDPOINT': JSON.stringify(endpoint) },
    build: {
      write: false, minify: false,
      lib: { entry: fileURLToPath(new URL('../src/lib/contact/submitEnquiry.ts', import.meta.url)), formats: ['es'] },
    },
  });
  return import(`data:text/javascript;base64,${Buffer.from(bundle.output[0].code).toString('base64')}`);
}

const endpoint = '/mock-enquiries';
const contact = await loadContact(endpoint);
const draft = {
  fullName: 'Ada Example', email: 'ada@example.invalid', company: '', service: 'other',
  serviceLabel: 'Something else', details: 'An isolated test enquiry.', source: 'https://example.invalid/contact',
};

test('submitted snapshot is independent of edits; only changed submissions get new keys', () => {
  const editable = { ...draft };
  const submitted = contact.prepareEnquiry(editable, null);
  editable.fullName = 'Later Editor';
  editable.serviceLabel = 'Another service';
  assert.equal(submitted.fullName, 'Ada Example');
  assert.equal(submitted.serviceLabel, 'Something else');
  assert.notEqual(contact.prepareEnquiry(editable, submitted).idempotencyKey, submitted.idempotencyKey);
  assert.equal(contact.prepareEnquiry({ ...draft }, submitted).idempotencyKey, submitted.idempotencyKey);
  assert.notEqual(contact.prepareEnquiry(draft, null).idempotencyKey, submitted.idempotencyKey);
});

test('missing configuration makes no request and keeps a copyable enquiry', async (t) => {
  const offline = await loadContact(' ');
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('unexpected request'));
  await assert.rejects(offline.submitEnquiry(draft), offline.EnquiryNotConfiguredError);
  assert.equal(fetch.mock.callCount(), 0);
  assert.match(offline.formatEnquiry(draft), /Name: Ada Example\nEmail: ada@example\.invalid\nService: Something else\n\nAn isolated test enquiry\./);
});

test('timeout aborts the POST, reports uncertain delivery, and unchanged retry sends exactly the same payload and key', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const posts = [];
  let finishLate;
  t.mock.method(globalThis, 'fetch', (url, init) => {
    assert.equal(url, endpoint);
    assert.equal(init.method, 'POST');
    posts.push(init);
    // Deliberately ignore abort. A stalled transport must not keep the form busy.
    return posts.length === 1 ? new Promise((resolve) => { finishLate = resolve; }) : Promise.resolve({ ok: true });
  });
  const first = contact.prepareEnquiry(draft, null);
  const pending = contact.submitEnquiry(first);
  t.mock.timers.tick(contact.ENQUIRY_TIMEOUT_MS - 1);
  assert.equal(posts[0].signal.aborted, false);
  t.mock.timers.tick(1);
  await assert.rejects(pending, (error) => error instanceof contact.EnquiryTimeoutError && /may already have been received/i.test(error.message));
  assert.equal(posts[0].signal.aborted, true);

  const retry = contact.prepareEnquiry({ ...draft, source: `${draft.source}#contact` }, first);
  await contact.submitEnquiry(retry);
  finishLate({ ok: true });
  assert.deepEqual(JSON.parse(posts[0].body), first);
  assert.equal(posts[0].headers['Idempotency-Key'], first.idempotencyKey);
  assert.equal(posts[1].headers['Idempotency-Key'], first.idempotencyKey);
  assert.equal(posts[1].body, posts[0].body);
  t.mock.timers.tick(contact.ENQUIRY_TIMEOUT_MS);
  assert.equal(posts[1].signal.aborted, false, 'successful requests release their deadline timer');
});

test('caller cancellation aborts immediately and remains distinct from timeout', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let transportSignal;
  const fetch = t.mock.method(globalThis, 'fetch', (_url, init) => {
    transportSignal = init.signal;
    return new Promise(() => {});
  });
  const owner = new AbortController();
  const pending = contact.submitEnquiry(draft, { signal: owner.signal });
  owner.abort();
  t.mock.timers.tick(contact.ENQUIRY_TIMEOUT_MS);
  await assert.rejects(pending, { name: 'AbortError' });
  assert.equal(transportSignal.aborted, true);
  await assert.rejects(contact.submitEnquiry(draft, { signal: owner.signal }), { name: 'AbortError' });
  assert.equal(fetch.mock.callCount(), 1);
});

test('HTTP rejection retains the status; a lost connection does not assert non-delivery', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  await assert.rejects(contact.submitEnquiry(draft), (error) => error instanceof contact.EnquiryRequestError && error.status === 503);
  fetch.mock.mockImplementation(async () => { throw new TypeError('network failure'); });
  await assert.rejects(contact.submitEnquiry(draft), /may already have been received/i);
});
