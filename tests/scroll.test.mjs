import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

async function loadScroll() {
  const [bundle] = await build({
    configFile: false,
    envFile: false,
    logLevel: 'silent',
    build: {
      write: false,
      minify: false,
      lib: {
        entry: fileURLToPath(new URL('../src/lib/scroll/scrollTo.ts', import.meta.url)),
        formats: ['es'],
      },
    },
  });
  return import(`data:text/javascript;base64,${Buffer.from(bundle.output[0].code).toString('base64')}`);
}

function rect(partial) {
  return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, ...partial };
}

function installDom({
  pathname = '/',
  search = '',
  hash = '',
  scrollY = 0,
  reduce = false,
  elements = {},
  headerHeight = 72,
} = {}) {
  const nodes = new Map(Object.entries(elements));
  let state = null;
  let url = `https://example.invalid${pathname}${search}${hash}`;

  const location = {
    get pathname() {
      return new URL(url).pathname;
    },
    get search() {
      return new URL(url).search;
    },
    get hash() {
      return new URL(url).hash;
    },
  };

  const document = {
    getElementById(id) {
      return nodes.get(id) ?? null;
    },
    querySelector(sel) {
      if (sel === 'header') return { getBoundingClientRect: () => rect({ height: headerHeight }) };
      return null;
    },
  };

  const history = {
    get state() {
      return state;
    },
    replaceState(next, _title, href) {
      state = next;
      if (typeof href === 'string') url = new URL(href, url).href;
    },
  };

  const scrollCalls = [];
  globalThis.window = {
    scrollY,
    location,
    history,
    matchMedia: (query) => ({
      matches: reduce && String(query).includes('prefers-reduced-motion: reduce'),
    }),
    scrollTo(opts) {
      scrollCalls.push(opts);
    },
  };
  globalThis.document = document;
  globalThis.history = history;
  return { scrollCalls, setState(next) { state = next; }, get url() { return url; } };
}

const scroll = await loadScroll();

test('idFromHash ignores empty and malformed escapes, keeps valid encoded ids', () => {
  assert.equal(scroll.idFromHash(''), null);
  assert.equal(scroll.idFromHash('#'), null);
  assert.equal(scroll.idFromHash('#%E0%A4%A'), null);
  assert.equal(scroll.idFromHash('#capability-hardware-technology-systems'), 'capability-hardware-technology-systems');
  assert.equal(scroll.idFromHash('#capability%2Dai'), 'capability-ai');
});

test('resolveTargetY subtracts header + sticky index for category targets only', () => {
  const index = {
    getBoundingClientRect: () => rect({ height: 48, top: 64, bottom: 112 }),
  };
  const categories = {
    querySelector(sel) {
      return sel === '[data-capability-index]' ? index : null;
    },
  };
  const capability = {
    getBoundingClientRect: () => rect({ height: 200, top: 500, bottom: 700 }),
    closest(sel) {
      return sel === '[data-categories]' ? categories : null;
    },
  };
  const contact = {
    getBoundingClientRect: () => rect({ height: 200, top: 900, bottom: 1100 }),
    closest() {
      return null;
    },
  };

  installDom({
    scrollY: 120,
    headerHeight: 64,
    elements: {
      'capability-hardware-technology-systems': capability,
      contact,
    },
  });

  assert.equal(scroll.resolveTargetY('missing'), null);
  assert.equal(scroll.resolveTargetY('capability-hardware-technology-systems'), 120 + 500 - 64 - 48);
  assert.equal(scroll.resolveTargetY('contact'), 120 + 900 - 64);
});

test('registered resolvers win over DOM geometry', () => {
  const panel = {
    getBoundingClientRect: () => rect({ height: 10, top: 40, bottom: 50 }),
    closest() {
      return null;
    },
  };
  installDom({ elements: { 'panel-A': panel }, headerHeight: 72, scrollY: 0 });
  const unregister = scroll.registerScrollResolver((id) => (id === 'panel-A' ? 321 : null));
  assert.equal(scroll.resolveTargetY('panel-A'), 321);
  unregister();
  assert.equal(scroll.resolveTargetY('panel-A'), 40 - 72);
});

test('scrollToId preserves history state and query; uses instant for immediate jumps', () => {
  const contact = {
    getBoundingClientRect: () => rect({ height: 100, top: 400, bottom: 500 }),
    closest() {
      return null;
    },
    hasAttribute() {
      return false;
    },
    setAttribute() {},
    focus() {},
  };
  const env = installDom({
    pathname: '/',
    search: '?from=footer',
    hash: '#old',
    headerHeight: 72,
    elements: { contact },
  });
  env.setState({ idx: 3, key: 'abc', usr: { keep: true } });

  assert.equal(scroll.scrollToId('contact', { immediate: true }), true);
  assert.deepEqual(env.scrollCalls[0], { top: 400 - 72, behavior: 'instant' });
  assert.deepEqual(history.state, { idx: 3, key: 'abc', usr: { keep: true } });
  assert.equal(window.location.search, '?from=footer');
  assert.equal(window.location.hash, '#contact');
});
