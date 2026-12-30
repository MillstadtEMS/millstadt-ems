// Regression tests for protected pages with synthetic roles and in-memory providers.
// From the project root, use a temporary dependency folder:
//   dir=$(mktemp -d)
//   npm install --ignore-scripts --no-save --prefix "$dir" jsdom@31.3.0 @testing-library/user-event@14.6.15 @electric-sql/pglite@0.6.4
//   for suite in shell logout pdf editor game inventory dev financial; do
//     NODE_PATH="$dir/node_modules" node scripts/test-crew-workflows.cjs "$suite" || exit 1
//   done
// Optional arguments after suite: results JSON file, then a JSON shell matrix of
// [page path, role, width, action labels] rows. Width controls the simulated DOM,
// not browser layout. No provider credentials, live HTTP or physical hardware.
for (const key of Object.keys(process.env)) if (!['NODE_PATH', 'HOME', 'TMPDIR', 'PATH', 'LANG', 'USER'].includes(key)) delete process.env[key];
process.env.NEXT_TELEMETRY_DISABLED = '1';
process.env.PUBLIC_CONTENT_DATABASE_DISABLED = 'true';
const fs = require('fs'),
  path = require('path'),
  moduleApi = require('module'),
  {
    createRequire
  } = moduleApi;
const site = path.resolve(__dirname, '..');
process.chdir(site);
const from = createRequire(path.join(site, 'package.json'));
const {
  JSDOM,
  VirtualConsole
} = require('jsdom');
// Navigation is recorded by the router mock. JSdom cannot change documents.
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', e => {
  if (!e.message.includes('navigation to another Document')) throw e;
});
const jsdom = new JSDOM('<!doctype html><html><body><div class="board-root" id="root"></div></body></html>', {
  url: 'https://fixture.invalid/',
  pretendToBeVisual: true,
  virtualConsole
});
const w = jsdom.window;
for (const n of ['window', 'document', 'navigator', 'FormData', 'localStorage', 'sessionStorage', 'HTMLElement', 'HTMLDialogElement', 'MutationObserver', 'Node', 'Element', 'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame']) Object.defineProperty(global, n, {
  value: w[n],
  configurable: true,
  writable: true
});
global.IS_REACT_ACT_ENVIRONMENT = true;
const nodeClear = global.clearInterval;
global.clearInterval = id => typeof id === 'number' ? w.clearInterval(id) : nodeClear(id);
w.matchMedia = query => ({
  matches: query.includes('min-width') ? w.innerWidth >= 900 : w.innerWidth < 700,
  media: query,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {}
});
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
  this.querySelector('button')?.focus();
};
w.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
w.HTMLElement.prototype.getClientRects = function () {
  return this.isConnected ? [{}] : [];
};
const React = from('react'),
  {
    createRoot
  } = from('react-dom/client'),
  {
    act,
    createElement: h
  } = React;
const user = require('@testing-library/user-event').default.setup({
  document: w.document,
  delay: null
});
const logged = [],
  requests = [],
  results = [];
let pagePath = '/board',
  role = 'guest',
  width = 1440,
  renderedRoot = null;
const redirect = target => logged.push(target);
const router = {
  push: redirect,
  replace: redirect,
  refresh() {}
};
const nav = {
  usePathname: () => pagePath,
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams()
};
const mockLink = React.forwardRef(function FixtureLink({
  href,
  children,
  onClick,
  prefetch,
  ...props
}, ref) {
  void prefetch;
  return h('a', {
    ...props,
    ref,
    href,
    onClick: e => {
      onClick?.(e);
      e.preventDefault();
      logged.push(href);
    }
  }, children);
});
const mockImage = ({
  src,
  alt,
  width,
  height
}) => h('img', {
  src: typeof src === 'string' ? src : src.src,
  alt,
  width,
  height
});
const nativeLoad = moduleApi._load;
moduleApi._load = function (id, ...args) {
  if (id === 'next/navigation') return nav;
  if (id === 'next/link') return mockLink;
  if (id === 'next/image') return mockImage;
  if (id.endsWith('.css')) return {};
  return nativeLoad.call(this, id, ...args);
};
w.document.addEventListener('click', ev => {
  const anchor = ev.target.closest('a');
  if (anchor && !ev.defaultPrevented) {
    ev.preventDefault();
    logged.push(anchor.getAttribute('href'));
  }
});
const load = file => from('tsx/cjs/api').require(path.join(site, file), __filename).default;
const css = (s, c = document) => c?.querySelector(s),
  all = (s, c = document) => [...c.querySelectorAll(s)];
const key = async (el, k) => act(async () => {
  el.focus();
  await user.keyboard(k);
});
const click = async el => act(async () => {
  el.click();
});
const name = el => el?.getAttribute('aria-label') || el?.getAttribute('title') || el?.textContent.trim().replace(/\s+/g, ' ').slice(0, 65);
const get = file => from('tsx/cjs/api').require(path.join(site, file), __filename);
const NextRequest = from('next/server').NextRequest;
const cryptoApi = require('node:crypto');
const req = (url, opts = {}) => new NextRequest('https://fixture.invalid' + url, {
  ...opts,
  headers: {
    Origin: 'https://fixture.invalid',
    ...opts.headers
  }
});
let token = 'synthetic-test-qr-only-0000000000000000000';
nav.useParams = () => ({
  token
});
nav.notFound = () => {
  throw Error('not-found');
};
nav.redirect = p => {
  throw Error('redirect:' + p);
};
let me = () => role === 'guest' || role === 'board' ? null : {
  isActive: role !== 'inactive',
  id: 'test-actor',
  username: 'testactor',
  firstName: 'Test',
  lastName: 'Account',
  isAdmin: ['supervisor', 'admin'].includes(role),
  canViewAnalytics: role === 'supervisor'
};
const admin = () => me()?.isAdmin ? me() : null;
const mocks = {
  '@/lib/admin/auth': {
    currentAdmin: async () => admin(),
    isAdminAuthed: async () => !!admin(),
    requireAdmin: async () => admin() ? null : Response.json({
      error: 'Access denied'
    }, {
      status: 401
    })
  },
  '@/lib/lounge/auth': {
    LOUNGE_COOKIE_NAME: 'mas_lounge',
    LOUNGE_PREAUTH_COOKIE_NAME: 'mas_lounge_preauth',
    currentEmployee: async () => me(),
    verifySessionToken: async () => me(),
    currentEmployeeForPasswordChange: async () => me()
  },
  '@/lib/security/rate-limit': {
    checkRateLimit: async () => ({
      allowed: true
    })
  },
  '@/lib/lounge/employees': {
    getEmployee: async () => me()
  },
  '@/lib/inventory/auth': {
    INVENTORY_COOKIE_NAME: 'mas_inventory',
    isInventoryAuthedFromRequest: async () => !!me()?.isActive
  },
  '@/lib/truckcheck/auth': {
    COOKIE_NAME: 'mas_truckcheck',
    currentTruckCheckEmployee: async () => me()
  },
  '@/lib/neon': {
    sql: () => {
      throw Error('SQL forbidden');
    }
  },
  'server-only': {}
};
const prior = moduleApi._load;
moduleApi._load = function (id, ...args) {
  return id in mocks ? mocks[id] : prior.call(this, id, ...args);
};
const defaults = {
  '/api/lounge/me/required-acks': {
    count: 0
  },
  '/api/lounge/messages': {
    conversations: []
  },
  '/api/lounge/notifications': {
    unread: 0,
    notifications: []
  },
  '/api/admin/forms': {
    registry: [{
      label: 'Leave request',
      id: 'leave_request'
    }]
  },
  '/api/lounge/form-requests': {
    catalog: [{
      label: 'Leave request',
      id: 'leave_request'
    }]
  },
  '/api/admin/submissions': [{
    formType: 'Employment Application',
    total: 2,
    unread: 0
  }]
};
let fetchLocal;
global.fetch = w.fetch = async (url, opts = {}) => {
  if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) throw Error('External fetch blocked');
  const method = opts.method || 'GET';
  requests.push([url, method, opts]);
  const response = await fetchLocal?.(url, method, opts);
  if (response) return response;
  if (url === '/api/lounge/me') return me() ? Response.json({
    employee: me()
  }) : Response.json({}, {
    status: 401
  });
  if (method === 'GET') return Response.json(defaults[url] || {});
  throw Error('Unexpected ' + method + ' ' + url);
};
const button = (label, scope = document) => all('button', scope).find(el => name(el) === label || el.textContent.trim() === label);
const clickBtn = async (label, scope) => {
  const b = button(label, scope);
  if (!b) throw Error('Missing ' + label + ' among: ' + all('button').map(name).join(', '));
  await click(b);
};
const twice = async b => act(async () => {
  b.click();
  b.click();
});
const type = async (el, str) => act(async () => {
  await user.clear(el);
  if (str) await user.type(el, str);
});
const select = async (el, value) => act(async () => {
  await user.selectOptions(el, value);
});
const has = part => document.body.textContent.includes(part);
const count = (url, method) => requests.filter(([path, verb]) => path === url && verb === method).length;
const verify = (condition, test, note, labels = []) => {
  const item = {
    path: pagePath,
    role,
    test,
    pass: !!condition,
    note,
    labels
  };
  results.push(item);
  if (!condition) console.error('FAIL', JSON.stringify(item));
};
async function mount(component, props = {}) {
  if (renderedRoot) await act(async () => renderedRoot.unmount());
  localStorage.clear();
  sessionStorage.clear();
  w.innerWidth = width;
  renderedRoot = createRoot(css('#root'));
  await act(async () => renderedRoot.render(h(component, props)));
}
const command = process.argv[2] || 'shell';
const save = () => {
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(results));
};
process.on('uncaughtException', err => {
  save();
  console.error(err);
  process.exit(1);
});
async function shell() {
  const Lounge = load('components/lounge/LoungeShell.tsx');
  const logout = get('app/api/lounge/logout/route.ts');
  const proxy = get('proxy.ts').proxy;
  const expiry = ['mas_lounge', 'mas_lounge_preauth', 'mas_inventory', 'mas_truckcheck', 've_session'];
  const styles = document.createElement('style');
  styles.textContent = '#root .lounge-mobile-bar,#root .lounge-bottom-nav{display:flex!important}';
  document.head.append(styles);
  let ix = 0;
  const matrix = process.argv[4] ? JSON.parse(fs.readFileSync(process.argv[4], 'utf8')) : [['/admin', 'supervisor', 1440, ['Command', 'Submission queues', 'Form library', 'Operations', 'Control Room', 'Dev Tools', 'Sign out']], ['/lounge', 'employee', 390, ['Open lounge menu', 'Home Base', 'My Desk', 'Forms & Paperwork', 'Station Tools', 'Sign out']], ['/inventory', 'editor', 390, ['Sign out']], ['/truckcheck', 'admin', 1440, ['Sign out']]];
  for (const [pathName, r, size, labels] of matrix) {
    role = r;
    width = size;
    pagePath = pathName;
    const effective = pagePath === '/inventory/state' ? '/inventory' : pagePath === '/admin/login' ? '/lounge' : pagePath === '/truckcheck/login' ? '/truckcheck' : pagePath;
    nav.usePathname = () => effective;
    const detail = 'Shared LoungeShell, synthetic ' + width + 'px DOM' + (effective !== pagePath ? ' on ' + effective + ' after redirect or menu return' : '');
    await mount(Lounge, {
      me: me()
    });
    let scope = css('.lounge-sidebar-desktop');
    if (size < 600 && labels.some(l => l !== 'Sign out')) {
      await clickBtn('Open lounge menu');
      scope = css('.lounge-mobile-drawer');
      verify(scope?.open && button('Open lounge menu').getAttribute('aria-expanded') === 'true', 'Open crew drawer', detail, ['Open lounge menu']);
    }
    const expand = async el => {
      if (el.getAttribute('aria-expanded') === 'true') await click(el);
      await click(el);
      const panel = document.getElementById(el.getAttribute('aria-controls'));
      verify(el.getAttribute('aria-expanded') === 'true' && !panel?.hidden && !!css('a,button', panel), 'Open ' + name(el), detail, [name(el)]);
    };
    for (const label of labels) {
      if (['Open lounge menu', 'Sign out'].includes(label)) continue;
      if (label === 'Dev Tools') {
        const link = css('a[href="/admin/dev-tools"]', scope);
        if (!link) throw Error('Missing development tools link');
        const parent = link.closest('[id][hidden]');
        if (parent) await expand(css('button[aria-controls="' + parent.id + '"]', scope));
        await click(link);
        const res = await proxy(req(logged.at(-1), {
          headers: {
            cookie: 'mas_lounge=test'
          }
        }));
        verify(logged.at(-1) === '/admin/dev-tools' && res.status === 200, 'Open development tools', detail + ' in development admin mode', [label]);
        continue;
      }
      if (['Form library', 'Submission queues'].includes(label) && !button(label, scope)) await expand(button('Command', scope));
      const b = button(label, scope);
      if (!b) throw Error('Missing expected heading ' + label);
      const parent = b.closest('[id][hidden]');
      if (parent) await expand(css('button[aria-controls="' + parent.id + '"]', scope));
      await expand(b);
    }
    if (labels.includes('Sign out')) {
      const b = button('Sign out', size < 600 ? css('.lounge-mobile-bar') : scope),
        form = b?.form;
      let sends = 0,
        denials = 0;
      const sink = e => {
        if (e.defaultPrevented) denials++;else sends++;
        e.preventDefault();
      };
      document.addEventListener('submit', sink);
      await twice(b);
      document.removeEventListener('submit', sink);
      const result = await logout.POST(req(form.getAttribute('action'), {
        method: form.method.toUpperCase()
      }));
      const cookies = result.cookies.getAll();
      const ok = form.getAttribute('action') === '/api/lounge/logout' && form.method === 'post' && b.disabled && sends === 1 && denials === 1 && result.status === 303 && new URL(result.headers.get('location')).pathname === '/lounge/goodbye' && cookies.length === expiry.length && expiry.every(c => cookies.some(x => x.name === c && x.maxAge === 0 && !x.value && x.httpOnly && x.path === '/'));
      verify(ok, 'Sign out and repeat in same tick', detail + '; real POST handler returned 303, expired five crew cookies. ' + sends + ' accepted, ' + denials + ' repeats prevented.', ['Sign out']);
    }
    if (++ix % 50 === 0) {
      console.log('matrix', ix);
      save();
    }
  }
}
async function guard(pathname) {
  const proxy = get('proxy.ts').proxy;
  pagePath = pathname;
  for (role of ['guest', 'inactive', 'employee', 'editor', 'board', 'admin', 'supervisor']) {
    const res = await proxy(req(pathname, {
      headers: {
        cookie: 'mas_lounge=synthetic'
      }
    }));
    verify((admin() ? res.status === 200 : res.status === 307 && new URL(res.headers.get('location')).pathname === '/lounge/login') && res.headers.get('cache-control').includes('no-store'), 'Page authorization', 'Actual proxy, simulated role. HTTP ' + res.status);
  }
}
async function editor() {
  const path = '/admin/visual-editor',
    base = '/api/admin/visual-editor',
    content = base + '/content';
  await guard(path);
  process.env.VISUAL_EDITOR_PASSWORD = 'fixture-' + cryptoApi.randomUUID();
  process.env.VE_SECRET = cryptoApi.randomUUID();
  let cookie = '',
    rows = [{
      key: 'homepage.hero.eyebrow',
      liveValue: 'Fixture',
      draftValue: null
    }],
    bad = '',
    logs = [];
  mocks['next/headers'] = {
    cookies: async () => ({
      get: key => key === 've_session' ? {
        value: cookie
      } : null
    })
  };
  mocks['@/lib/db'] = {
    getAllContent: async () => [...rows, {
      key: 'inventory_password_hash',
      liveValue: 'excluded',
      draftValue: null
    }],
    saveDraft: async (k, v) => {
      rows = rows.map(r => r.key === k ? {
        ...r,
        draftValue: v
      } : r);
    },
    publishAllDrafts: async () => {
      rows = rows.map(r => ({
        ...r,
        liveValue: r.draftValue ?? r.liveValue,
        draftValue: null
      }));
    },
    logChange: async c => logs.push(c)
  };
  const auth = get('app/api/admin/visual-editor/route.ts'),
    api = get('app/api/admin/visual-editor/content/route.ts'),
    Page = load('app/admin/visual-editor/page.tsx');
  fetchLocal = async (url, method, opts) => {
    if (method === 'HEAD') return new Response(null, {
      headers: {
        'X-Frame-Options': 'DENY'
      }
    });
    if (method === bad) return Response.json({
      error: 'Synthetic failure'
    }, {
      status: 503
    });
    if (bad === 'offline') throw Error('offline');
    const res = await (url === base ? auth : api)[method](req(url, opts));
    if (res.cookies.get('ve_session')) cookie = res.cookies.get('ve_session').value;
    return res;
  };
  for (role of ['guest', 'employee', 'board', 'editor', 'inactive']) {
    const res = await auth.POST(req(base, {
      method: 'POST'
    }));
    verify(res.status === 401 && (await api.GET()).status === 401, 'Unauthorized editor operations', 'Local handlers reject non-admin provider.');
  }
  for (role of ['admin', 'supervisor']) {
    const note = 'React DOM → actual editor route, transient cookies and in-memory drafts';
    await mount(Page);
    const pass = css('input[type=password]');
    verify(pass && button('Unlock Editor').disabled && !css('aside'), 'Closed password gate', note, ['Enter editor password', 'Unlock Editor']);
    await type(pass, 'fixture');
    await key(pass, '{Enter}');
    verify(has('Incorrect password') && !css('aside') && !cookie, 'Wrong synthetic password', note, ['Enter editor password', 'Unlock Editor']);
    bad = 'offline';
    await clickBtn('Unlock Editor');
    bad = '';
    verify(!button('Unlock Editor').disabled && !!css('[role=alert]'), 'Retry after offline unlock', note, ['Unlock Editor']);
    await type(pass, process.env.VISUAL_EDITOR_PASSWORD);
    const pre = count(base, 'POST');
    await twice(button('Unlock Editor'));
    verify(cookie && css('aside') && count(base, 'POST') === pre + 1 && !(await (await api.GET()).json()).some(x => x.key.endsWith('_password_hash')), 'Unlock exactly once and exclude protected settings', note, ['Unlock Editor', 'Enter editor password']);
    for (const b of all('nav button')) {
      await click(b);
      const link = css('a[target="_blank"]');
      await click(link);
      verify(b.getAttribute('aria-current') === 'page' && logged.at(-1) === link.getAttribute('href') && link.href.includes('preview=ve') && !!css('label[for]') && !css('iframe'), 'Select editor page · ' + name(b), 'Preview link under DENY frame policy, no page content fetched', [name(b), 'Open draft preview in new tab']);
    }
    await clickBtn('Homepage');
    for (const opt of all('select option')) {
      await select(css('select'), opt.value);
      verify(css('a[target]').href.includes('season-preview=' + opt.value), 'Preview option · ' + opt.textContent, 'Checked preview URL', ['Season', opt.textContent]);
    }
    const old = css('a[target]').href;
    await clickBtn('Refresh preview');
    verify(old !== css('a[target]').href && requests.at(-1)[1] === 'HEAD', 'Refresh preview URL', note, ['Refresh preview']);
    const field = css('input');
    const initial = field.value;
    await type(field, 'Edited');
    await clickBtn('Revert');
    verify(field.value === initial && button('Save Draft').disabled, 'Revert pending edits', note, ['Revert']);
    const patch = 'Synthetic ' + role;
    await type(field, patch);
    bad = 'POST';
    const n = count(content, 'PUT');
    await twice(button('Publish'));
    verify(count(content, 'PUT') === n && css('[role=alert]') && field.value === patch && !button('Publish').disabled && !has('site updated'), 'Block publish on failed draft and preserve edit', note, ['Save Draft', 'Publish']);
    bad = '';
    const before = count(content, 'POST');
    await twice(button('Save Draft'));
    verify(has('Draft saved') && rows[0].draftValue === patch && count(content, 'POST') === before + 1 && button('Save Draft').disabled, 'Save draft once', note, ['Save Draft']);
    bad = 'PUT';
    await clickBtn('Publish');
    verify(!!css('[role=alert]') && !has('site updated') && rows[0].liveValue === initial, 'Publish error remains visible without changing live data', note, ['Publish']);
    bad = '';
    const prior = count(content, 'PUT');
    await twice(button('Publish'));
    verify(has('site updated') && rows[0].liveValue === patch && rows[0].draftValue === null && prior + 1 === count(content, 'PUT'), 'Publish to memory once', note, ['Publish']);
    bad = 'DELETE';
    await clickBtn('Lock Editor');
    verify(has('Lock not confirmed') && !!cookie, 'Failed lock warns staff', note, ['Lock Editor']);
    bad = '';
    await clickBtn('Lock Editor');
    verify(!cookie && css('input[type=password]').value === '' && (await api.GET()).status === 401, 'Lock clears password and expires editor cookie', note, ['Lock Editor']);
  }
}
async function game() {
  const url = '/api/admin/game-scores';
  await guard('/admin/game-scores');
  const Page = load('app/admin/game-scores/page.tsx'),
    api = get('app/api/admin/game-scores/route.ts'),
    storeModule = get('lib/ems-arcade/board-store.ts');
  let bad = 0;
  fetchLocal = async (path, method, opts) => bad ? Response.json({}, {
    status: bad
  }) : api[method](req(path, opts));
  for (role of ['guest', 'employee', 'editor', 'inactive', 'board']) {
    await mount(Page);
    verify(has('Admin access required') && !css('[role=switch]') && (await api.POST(req(url, {
      method: 'POST'
    }))).status === 401, 'Non-admin denied', 'Real score handler with synthetic role.');
  }
  for (role of ['admin', 'supervisor']) {
    const note = 'Actual score endpoint, development memory store, synthetic role';
    process.env.NODE_ENV = 'test';
    await mount(Page);
    verify(has('temporarily unavailable'), 'Closed storage warning', note);
    process.env.NODE_ENV = 'development';
    global.__millstadtArcadeStore = storeModule.memoryBoard().store;
    const store = storeModule.boardStore();
    const prior = count(url, 'GET');
    await clickBtn('Refresh');
    verify(has('No scores waiting') && count(url, 'GET') === prior + 1, 'Retry and show empty board', note, ['Refresh']);
    await twice(css('[role=switch]'));
    verify((await store.state()).typed && has('Typed names enabled'), 'Enable typed names once', note, ['Allow typed names']);
    await clickBtn('Undo');
    verify(!(await store.state()).typed, 'Undo setting', note, ['Undo']);
    await click(css('[role=switch]'));
    for (const held of [false, true]) {
      const display = held ? null : 'TESTRUN';
      await store.save((await store.state()).revision, {
        id: cryptoApi.randomUUID(),
        game: 'scene-safe',
        score: held ? 48123 : 113,
        alias: 'HAPPY KOALA 2',
        digest: display ? cryptoApi.createHash('sha256').update(display).digest('hex') : null,
        rules: 4
      }, display, held);
    }
    await clickBtn('Refresh');
    verify(all('button').filter(x => name(x) === 'Approve').length === 2, 'Refresh displays both held score and name', note, ['Refresh']);
    for (const [index, kind] of [[0, 'Name'], [1, 'Score']]) {
      for (const action of ['Hide', 'Approve']) {
        const panel = all('section')[index],
          n = count(url, 'POST');
        await twice(button(action, panel));
        verify(count(url, 'POST') === n + 1 && !button(action, panel) && has(kind + (action === 'Hide' ? ' hidden' : ' approved')), 'Single ' + action + ' on ' + kind, note, [action]);
        await clickBtn('Undo');
        verify(!!button(action, all('section')[index]), 'Undo ' + action + ' on ' + kind, note, ['Undo']);
      }
    }
    await clickBtn('Approve', all('section')[0]);
    for (const label of ['Remove name', 'Remove score']) {
      const before = count(url, 'POST');
      w.confirm = () => false;
      await clickBtn(label);
      verify(before === count(url, 'POST'), 'Cancel ' + label, note, [label]);
      w.confirm = () => true;
      await clickBtn(label);
      verify(before + 1 === count(url, 'POST') && !button('Undo') && !button(label), 'Confirm ' + label, note, [label]);
    }
    for (const [status, msg] of [[429, 'Please wait'], [500, 'Review list unavailable'], [401, 'Admin access required']]) {
      bad = status;
      await clickBtn('Refresh');
      verify(has(msg) && !button('Approve'), 'Refresh HTTP ' + status, 'Injected response with retry feedback.', ['Refresh']);
    }
    bad = 0;
    await click(css('a'));
    verify(logged.at(-1) === '/admin', 'Return to Admin', 'Recorded router destination', ['Admin']);
  }
}
async function inventory() {
  delete global.window;
  delete global.document;
  const {
    PGlite
  } = require('@electric-sql/pglite');
  const db = new PGlite();
  await db.waitReady;
  global.window = w;
  global.document = w.document;
  function tagged(db) {
    const sql = (parts, ...values) => db.query(parts.reduce((s, p, i) => s + (i ? '$' + i : '') + p, ''), values).then(x => x.rows);
    sql.transaction = fn => db.transaction(async tx => Promise.all(fn(tagged(tx))));
    return sql;
  }
  const sql = tagged(db);
  process.env.DATABASE_URL = 'memory://fixture.invalid';
  mocks['@neondatabase/serverless'] = {
    neon: () => sql
  };
  mocks['@/lib/neon'] = {
    sql: () => sql
  };
  let sends = 0;
  mocks['@/lib/inventory/email'] = {
    sendInventoryEmail: async () => {
      sends++;
    },
    sendInventoryOrderEmail: async () => {
      sends++;
    }
  };
  const items = get('lib/inventory/db.ts');
  await items.ensureInventorySchema();
  await db.exec("INSERT INTO inventory_categories(id,name,slug,inventory_type) VALUES ('cat001','Fixture','demo','state'),('cat002','Other','other','state'); INSERT INTO inventory_items(id,category_id,name,location,par,current_stock) VALUES ('demo001','cat001','Test A','Illinois',10,4),('demo002','cat002','Test B','SWIL',8,7)");
  const second = token + 'B';
  await db.query("INSERT INTO inventory_qr_tokens (id,token,item_id) VALUES ('qr1',$1,'demo001'),('qr2',$2,'demo002')", [token, second]);
  const scanAPI = get('app/api/inventory/scan/[token]/route.ts'),
    list = get('app/api/inventory/items/route.ts'),
    single = get('app/api/inventory/items/[id]/route.ts'),
    submit = get('app/api/inventory/submit/route.ts');
  const Scan = load('app/inventory/scan/[token]/page.tsx'),
    State = load('app/inventory/state/page.tsx');
  const base = '/api/inventory/scan/',
    itemsUrl = '/api/inventory/items?type=state',
    submitUrl = '/api/inventory/submit';
  let bad = '',
    guide = false,
    operations = [];
  fetchLocal = async (url, method, opts) => {
    if (url === bad) return Response.json({
      error: 'Synthetic failure'
    }, {
      status: 503
    });
    if (url === '/inventory/m3935/locator') return guide ? Response.json([{
      category: 'demo',
      section: 'Illinois',
      name: 'Test A',
      id: 'st_fixture'
    }]) : Response.json({}, {
      status: 404
    });
    const request = req(url, opts);
    if (url.startsWith(base)) return scanAPI[method](request, {
      params: Promise.resolve({
        token: url.slice(base.length)
      })
    });
    if (url.startsWith(itemsUrl)) return list.GET(request);
    if (url.startsWith('/api/inventory/items/')) return single[method](request, {
      params: Promise.resolve({
        id: url.split('/').at(-1)
      })
    });
    if (url === submitUrl) return submit.POST(request);
  };
  const track = global.fetch;
  global.fetch = w.fetch = (...args) => {
    const p = track(...args);
    operations.push(p);
    return p;
  };
  const settle = () => act(async () => {
    while (operations.length) await Promise.all(operations.splice(0));
  });
  const go = async fn => {
    await fn();
    await settle();
  };
  const commit = async (el, val) => {
    await type(el, val);
    await go(() => key(el, '{Enter}'));
  };
  const note = 'Local DOM + real inventory APIs with PGlite in memory and intercepted notifications';
  const patchReq = () => req(base + token, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': cryptoApi.randomUUID()
    },
    body: JSON.stringify({
      version: 1,
      currentStock: 77
    })
  });
  for (role of ['guest', 'inactive', 'board']) {
    pagePath = '/inventory/scan/[token]';
    const response = await scanAPI.GET(req(base + token), {
        params: Promise.resolve({
          token
        })
      }),
      data = await response.json();
    const denied = await scanAPI.PATCH(patchReq(), {
      params: Promise.resolve({
        token
      })
    });
    await go(() => mount(Scan));
    await click(css('a'));
    verify(denied.status === 401 && data.requiresAuthentication && data.currentStock === undefined && !data.location && logged.at(-1) === '/lounge/login?next=' + encodeURIComponent('/inventory/scan/' + token) && !css('input'), 'Limit unsigned QR to label and sign-in', note, ['Employee Sign In']);
    pagePath = '/inventory/state';
    await go(() => mount(State));
    verify(logged.at(-1) === '/inventory/login' && !css('input[type=number]') && (await submit.POST(patchReq())).status === 401, 'Reject unauthorized stock access and submission', note);
  }
  role = 'employee';
  pagePath = '/inventory/scan/[token]';
  const original = token;
  token += 'INVALID';
  await go(() => mount(Scan));
  verify(has('Invalid or expired QR code') && !css('input'), 'Unknown token rejected', note);
  token = original;
  bad = base + token;
  await go(() => mount(Scan));
  bad = '';
  await go(() => clickBtn('Try again'));
  verify(has('Test A') && css('#scan-quantity').value === '4', 'Retry after lookup error', note, ['Try again']);
  for (const value of ['', '-1', '4.9', '100001']) {
    await type(css('#scan-quantity'), value);
    const n = count(base + token, 'PATCH');
    await clickBtn('Save Now');
    await clickBtn('Queue & Scan More');
    verify(has('whole number') && count(base + token, 'PATCH') === n && !!css('#scan-quantity'), 'Reject quantity ' + (value || 'blank'), note, ['Save Now', 'Queue & Scan More']);
  }
  await type(css('#scan-quantity'), '5');
  await type(css('#scan-notes'), 'fixture');
  await db.exec("UPDATE inventory_items SET version=version+1 WHERE id='demo001'");
  await go(() => clickBtn('Save Now'));
  verify(has('updated by someone else') && css('#scan-quantity').value === '5', 'Conflict shows edit for review', note, ['Save Now']);
  const n = count(base + token, 'PATCH');
  await go(() => twice(button('Save Now')));
  const saved = await items.getItem('demo001');
  verify(has('Updated') && saved.currentStock === 5 && saved.notes === 'fixture' && count(base + token, 'PATCH') === n + 1, 'Direct QR count committed once', note, ['Save Now', 'Current Quantity', 'Notes (optional)']);
  await go(() => mount(Scan));
  await clickBtn('Queue & Scan More');
  await go(() => clickBtn('Remove'));
  verify(has('Test A') && !!button('Save Now'), 'Remove last queued count and return to the item', note, ['Remove']);
  await type(css('#scan-quantity'), '6');
  await clickBtn('Queue & Scan More');
  await type(css('#next-scan'), 'invalid');
  await clickBtn('Load item');
  verify(has('Enter a valid') && has('Queued Items (1)'), 'Invalid secondary token keeps current queue', note, ['Load item']);
  await type(css('#next-scan'), '/inventory/scan/' + second);
  await go(() => clickBtn('Load item'));
  verify(has('Test B') && has('Queued Updates (1)') && button('Save Now').disabled, 'Load second scan without losing the first', note, ['Load item']);
  await type(css('#scan-quantity'), '8');
  await clickBtn('Queue & Scan More');
  verify(has('Queued Items (2)') && !has('QR Code Error'), 'Queue a second count without an error screen', note, ['Queue & Scan More']);
  bad = submitUrl;
  await go(() => twice(button('Submit All')));
  bad = '';
  const pendingCount = requests.filter(x => x[1] === 'PATCH').length;
  verify(has('Counts saved') && !!button('Retry summary') && (await items.getItem('demo001')).currentStock === 6 && (await items.getItem('demo002')).currentStock === 8, 'Batch saved but summary error visible', note, ['Submit All']);
  await go(() => twice(button('Retry summary')));
  verify(has('Updated') && sends === 1 && pendingCount === requests.filter(x => x[1] === 'PATCH').length && (await items.getSubmissions()).length === 1, 'Retry summary once without reapplying counts', note, ['Retry summary']);
  await go(() => mount(Scan));
  role = 'guest';
  await go(() => clickBtn('Save Now'));
  verify(logged.at(-1)?.startsWith('/lounge/login?next='), 'Session timeout during save', note, ['Save Now']);
  role = 'employee';
  pagePath = '/inventory/state';
  let recognizer,
    starts = 0,
    stops = 0,
    aborts = 0;
  const captureRecognizer = instance => { recognizer = instance; };
  w.SpeechRecognition = class {
    constructor() {
      captureRecognizer(this);
    }
    start() {
      starts++;
    }
    stop() {
      stops++;
    }
    abort() {
      aborts++;
    }
  };
  w.HTMLElement.prototype.scrollIntoView = function () {};
  const context = new Proxy({}, {
    get: () => () => {}
  });
  const canvas = w.HTMLCanvasElement.prototype;
  canvas.getBoundingClientRect = () => ({
    width: 300,
    height: 150,
    left: 0,
    top: 0
  });
  canvas.getContext = () => context;
  canvas.toDataURL = () => 'data:image/png;base64,' + Buffer.from('synthetic-fixture').toString('base64');
  bad = itemsUrl;
  await go(() => mount(State));
  bad = '';
  await go(() => clickBtn('Try again'));
  verify(has('Test A') && !css('a[href*="m3935"]'), 'Retry failed list and omit unavailable guide', note, ['Try again']);
  guide = true;
  await go(() => act(async () => w.dispatchEvent(new Event('focus'))));
  for (const a of all('a[href*="m3935"]')) {
    await click(a);
    verify(logged.at(-1) === a.getAttribute('href') && a.target === '_blank' && a.rel.includes('noopener') && /#(illinois|locate-st_fixture)$/.test(a.href), 'Open equipment guide target', note + ' · navigation recorded.', [name(a)]);
  }
  await type(css('input[placeholder="Search..."]'), 'empty');
  verify(has('No matches'), 'Empty search', note, ['Search...']);
  await type(css('input[placeholder="Search..."]'), 'Illinois');
  verify(has('Test A'), 'Search by location', note, ['Search...']);
  await type(css('input[placeholder="Search..."]'), '');
  await click(all('button').find(x => x.textContent.startsWith('Other')));
  verify(has('Test B') && !has('Test A'), 'Switch categories', note, ['Other']);
  await click(all('button').find(x => x.textContent.startsWith('Fixture')));
  await clickBtn('Microphone');
  verify(starts === 1 && !!button('Stop'), 'Start speech input', 'Simulated speech API, no physical microphone.', ['Microphone']);
  const say = text => go(() => act(async () => recognizer.onresult?.({
    resultIndex: 0,
    results: [{
      isFinal: true,
      0: {
        transcript: text
      }
    }]
  })));
  await say('expired two');
  verify((await items.getItem('demo001')).expiredQty === 2, 'Speech command updates expected field', 'Simulated final speech event + real PGlite update.', ['Microphone']);
  await clickBtn('Stop');
  await say('expired three');
  verify(stops === 1 && !button('Stop') && (await items.getItem('demo001')).expiredQty === 2, 'Stop discards late speech', 'Simulated speech events.', ['Microphone', 'Stop']);
  await clickBtn('Microphone');
  await act(async () => recognizer.onerror({
    error: 'not-allowed'
  }));
  verify(has('Microphone access denied') && !button('Stop'), 'Permission error is visible', 'Simulated denial.', ['Microphone']);
  const stock = () => css('input[aria-label="Stock for Test A"]');
  await commit(stock(), '4.9');
  verify(has('whole number') && stock().value === '6', 'Reject and reset fractional stock', note, ['Stock']);
  bad = '/api/inventory/items/demo001';
  await commit(stock(), '14');
  bad = '';
  verify(has('Synthetic failure') && stock().value === '6', 'Rejected write restores saved stock', note, ['Stock']);
  await commit(stock(), '10');
  verify((await items.getItem('demo001')).currentStock === 10, 'Commit stock by Enter', note, ['Stock']);
  await clickBtn('Notes for Test A');
  await commit(css('input[placeholder="Add notes..."]'), 'demo');
  verify((await items.getItem('demo001')).notes === 'demo', 'Save item note', note, ['Notes for Test A', 'Add notes...']);
  const review = () => clickBtn('Review and submit inventory');
  await review();
  verify(css('dialog')?.open && button('Sign to enable').disabled && button('Clear').disabled, 'Open count with signature required', note, ['Review and submit inventory', 'Sign to enable', 'CLEAR']);
  await clickBtn('Cancel');
  verify(!css('dialog'), 'Close review with Cancel', note, ['Cancel']);
  await review();
  const sign = () => key(css('canvas'), '{Shift>}{ArrowRight}{/Shift}');
  await sign();
  verify(!button('Submit').disabled && !button('Clear').disabled, 'Keyboard stroke enables submission', 'Real signature component with synthetic canvas bitmap.', ['Sign to enable']);
  await clickBtn('Clear');
  verify(button('Sign to enable').disabled && button('Clear').disabled, 'Clear removes certification', note, ['CLEAR', 'Sign to enable']);
  await type(css('textarea'), 'simulation');
  await sign();
  const sent = sends,
    n0 = count(submitUrl, 'POST');
  await go(() => twice(button('Submit')));
  verify(count(submitUrl, 'POST') === n0 + 1 && has('Inventory submission failed') && sends === sent && (await items.getSubmissions()).length === 1, 'Rollback count if signature table unavailable', note + ' · transaction rollback verified, no notifications.', ['Submit']);
  await db.exec('CREATE TABLE lounge_signatures (id text primary key,employee_id text,purpose text,reference_id text,image_data_url text)');
  await go(() => twice(button('Submit')));
  const signed = (await db.query('SELECT s.items_updated, s.notes, x.purpose, x.employee_id FROM inventory_submissions s JOIN lounge_signatures x ON s.id=x.reference_id')).rows;
  verify(has('Submitted!') && signed.length === 1 && signed[0].employee_id === me().id && signed[0].purpose === 'inventory_state' && signed[0].notes === 'simulation' && sends === sent + 2, 'Commit signed inventory and match reference once', note, ['Submit', 'Sign to enable', 'Notes (optional)']);
  const repeat = await submit.POST(req(submitUrl, requests.filter(x => x[0] === submitUrl).at(-1)[2]));
  verify(repeat.headers.get('Idempotent-Replay') === 'true' && sends === sent + 2 && (await items.getSubmissions()).length === 2, 'Replay leaves counts and intercepted notifications unchanged', note);
  await clickBtn('Back to inventory menu');
  verify(logged.at(-1) === '/inventory', 'Return to inventory menu', 'Observed router push.', ['Back to inventory menu']);
  await clickBtn('Microphone');
  const prev = aborts;
  await mount(() => null);
  verify(aborts === prev + 1 && !recognizer.onresult, 'Unmount cancels speech capture and callbacks', 'Speech provider stub.', ['Microphone']);
  await db.close();
}
async function logout() {
  const truck = get('app/api/truckcheck/logout/route.ts'),
    inv = get('app/api/inventory/logout/route.ts'),
    lounge = get('app/api/lounge/logout/route.ts');
  const expected = ['mas_inventory', 'mas_lounge', 'mas_lounge_preauth', 'mas_truckcheck', 've_session'];
  const check = (res, names) => res.cookies.getAll().length === names.length && names.every(n => res.cookies.get(n)?.maxAge === 0 && res.cookies.get(n)?.value === '' && res.cookies.get(n)?.path === '/') && res.headers.get('cache-control').includes('no-store');
  for (role of ['guest', 'employee', 'inactive', 'editor', 'admin', 'supervisor', 'board']) {
    pagePath = '/inventory';
    for (const both of [false, true]) {
      const res = await inv.POST(req('/api/inventory/logout', {
        method: 'POST',
        headers: both ? {
          'x-inventory-sign-out': 'lounge'
        } : {}
      }));
      verify(check(res, both ? expected : ['mas_inventory']) && res.status === 200, both ? 'Combined sign out' : 'Inventory-only logout', 'Checked scope and expiry on real route handler.');
    }
    pagePath = '/lounge';
    const res = await lounge.POST(req('/api/lounge/logout', {
      method: 'POST'
    }));
    verify(check(res, expected) && res.status === 303, 'Lounge logout', 'Five crew cookies expire on logout. No board cookies changed.');
    pagePath = '/truckcheck';
    for (const html of [true, false]) {
      const res = await truck.POST(req('/api/truckcheck/logout', {
        method: 'POST',
        headers: {
          accept: html ? 'text/html' : 'application/json'
        }
      }));
      verify(check(res, ['mas_truckcheck']) && (html ? res.status === 303 && new URL(res.headers.get('location')).pathname === '/lounge' : res.status === 200 && (await res.json()).ok), html ? 'Truck Check form redirect' : 'API JSON response', 'Only the truck-check cookie is expired by local sign-out.');
    }
  }
  mocks['./TruckCheckForm'] = () => null;
  mocks['./guide'] = {
    getTruckGuide: async () => []
  };
  mocks['./history'] = {
    lastChecks: async () => []
  };
  mocks['@/lib/inventory/m3935'] = {
    namedEmployee: () => true
  };
  const Truck = load('app/truckcheck/page.tsx');
  for (role of ['admin', 'supervisor', 'editor', 'employee']) {
    const tree = await Truck();
    await mount(() => tree);
    const form = css('form[action="/api/truckcheck/logout"]');
    let submission;
    form.addEventListener('submit', e => {
      e.preventDefault();
      submission = truck.POST(req(form.getAttribute('action'), {
        method: form.method.toUpperCase(),
        headers: {
          accept: 'text/html'
        }
      }));
    });
    await click(css('button', form));
    const result = await submission;
    verify(form.method === 'post' && result?.status === 303 && check(result, ['mas_truckcheck']), 'Submit truck-check exit', 'Local React page + POST handler, HTML redirects to lounge.', ['Sign out', 'Sign out of Truck Check']);
  }
}
async function pdf() {
  const Forms = load('app/admin/forms/page.tsx'),
    registry = get('lib/lounge/forms/registry.ts').FORM_REGISTRY;
  const blank = get('app/api/admin/forms/[id]/blank-pdf/route.ts');
  const data = {
    '/api/admin/forms': {
      registry
    },
    '/api/admin/forms/insights': {
      byTypeLast30: [],
      recentActivity: [],
      finalizedThisMonth: 0,
      finalizedYtd: 0,
      pendingAssigned: 0,
      awaitingAdminReview: 0,
      draftAssignments: 0
    },
    '/api/admin/employees': {
      employees: []
    }
  };
  fetchLocal = async url => url in data ? Response.json(data[url]) : null;
  pagePath = '/admin/forms';
  for (role of ['supervisor', 'admin', 'employee', 'editor', 'board', 'guest']) {
    if (admin()) await mount(Forms);
    const links = all('a[href$="/blank-pdf"]');
    for (const [i, r] of registry.entries()) {
      const route = '/api/admin/forms/' + r.id + '/blank-pdf';
      let target = route;
      if (admin()) {
        target = undefined;
        links[i].addEventListener('click', e => {
          if (!e.defaultPrevented) target = e.currentTarget.getAttribute('href');
          e.preventDefault();
        }, {
          once: true
        });
        await click(links[i]);
      }
      const res = await blank.GET(req(target), {
        params: Promise.resolve({
          id: r.id
        })
      });
      const bytes = Buffer.from(await res.arrayBuffer());
      const ok = admin() ? target === route && res.status === 200 && bytes.subarray(0, 5).toString() === '%PDF-' && bytes.subarray(-20).includes('%%EOF') && res.headers.get('content-disposition').includes('BLANK_') && res.headers.get('cache-control').includes('no-store') : res.status === 401 && !bytes.includes('%PDF-');
      verify(ok, (admin() ? 'Blank PDF link' : 'Deny PDF') + ' · ' + r.id, route + ' · real local handler and PDF renderer, synthetic role provider, HTTP ' + res.status, admin() ? ['↓ Print blank PDF'] : []);
    }
  }
}
async function dev() {
  await guard('/admin/dev-tools');
  const base = '/api/admin/dev/test-user';
  const proxy = get('proxy.ts').proxy;
  process.env.NODE_ENV = 'production';
  for (role of ['guest', 'employee', 'admin', 'supervisor']) {
    const res = await proxy(req(pagePath, {
      headers: {
        cookie: 'mas_lounge=synthetic'
      }
    }));
    const api = await proxy(req(base, {
      headers: {
        cookie: 'mas_lounge=synthetic'
      }
    }));
    verify(res.status === 404 && api.status === 404, 'Production intentionally hides development UI and endpoints', 'Actual proxy, production feature gate.');
  }
  process.env.NODE_ENV = 'development';
  const dummy = {
    id: 'test-only',
    username: 'testuser',
    first_name: 'Test',
    last_name: 'User'
  };
  let row = dummy,
    acks = [],
    notes = [],
    deleted = [],
    fail = '',
    offline = false;
  mocks['@/lib/lounge/db'] = {
    sql: () => async (parts, ...params) => {
      const text = parts.join('?');
      if (/SELECT .*FROM lounge_employees/s.test(text) && text.includes("'testuser'")) return row ? [row] : [];
      if (text.includes('DELETE FROM') && params.length === 1 && params[0] === dummy.id) {
        if (fail && text.includes(fail)) throw Error('Synthetic failure');
        deleted.push(params[0]);
        return [{}];
      }
      throw Error('Unexpected synthetic operation');
    }
  };
  mocks['@/lib/lounge/acks'] = {
    createAck: async a => acks.push(a)
  };
  mocks['@/lib/lounge/notifications'] = {
    createNotifications: async n => notes.push(...n)
  };
  const Page = load('app/admin/dev-tools/page.tsx'),
    service = {};
  for (const action of ['', '/ack', '/notification', '/reset']) service[base + action] = get('app' + base + action + '/route.ts');
  fetchLocal = async (url, method, opts) => {
    if (url in service) {
      if (offline) throw Error('offline');
      return service[url][method](req(url, opts));
    }
  };
  const note = 'React + actual routes with a test-only SQL adapter and intercepted notification providers';
  for (role of ['guest', 'employee', 'editor', 'board']) {
    await mount(Page);
    const calls = await Promise.all(Object.entries(service).map(([url, api]) => url === base ? api.GET() : api.POST(req(url, {
      method: 'POST'
    }))));
    verify(logged.at(-1) === (me() ? '/lounge' : '/lounge/login') && calls.every(c => c.status === 401), 'Deny unauthorized roles across dummy tools', note);
  }
  for (role of ['supervisor', 'admin']) {
    row = null;
    await mount(Page);
    verify(has('No test user found') && !button('Push test acknowledgment'), 'Missing dummy state', note);
    row = dummy;
    offline = true;
    await mount(Page);
    offline = false;
    await clickBtn('Try again');
    verify(has('@testuser') && button('Push test acknowledgment'), 'Retry failed account lookup', note, ['Try again']);
    for (const a of all('a')) {
      await click(a);
      verify(['/admin/employees/test-only', '/admin/forms?targetTest=1', '/admin/employees/test-only/writeups/new'].includes(logged.at(-1)) && logged.at(-1) === a.getAttribute('href'), 'Synthetic link target ' + name(a), 'Navigation dispatch only.', [name(a)]);
    }
    const ack = 'Push test acknowledgment',
      bell = 'Drop a bell notification',
      reset = 'Wipe test user clean';
    for (const label of [ack, bell, reset]) {
      w.confirm = () => true;
      offline = true;
      await clickBtn(label);
      offline = false;
      verify(css('[role=alert]') && !button(label).disabled, 'Recover network failure ' + label, note, [label]);
    }
    const before = acks.length;
    await twice(button(ack));
    verify(acks.length === before + 1 && acks.at(-1).targetEmployeeId === dummy.id && has('Acknowledgment pushed'), 'Ack only for dummy', note, [ack]);
    const n = notes.length;
    await twice(button(bell));
    verify(notes.length === n + 1 && notes.at(-1).recipientId === dummy.id && has('Bell notification queued'), 'Bell only for dummy', note, [bell]);
    w.confirm = () => false;
    const d = deleted.length;
    await clickBtn(reset);
    verify(deleted.length === d, 'Cancel reset', note, [reset]);
    w.confirm = () => true;
    fail = 'lounge_forms';
    await clickBtn(reset);
    verify(has('Reset incomplete') && has('forms') && !has('wiped clean'), 'Report partial reset', note, [reset]);
    fail = '';
    const prior = deleted.length;
    await twice(button(reset));
    verify(deleted.length === prior + 10 && has('wiped clean'), 'Single dummy-only reset across ten logical tables', note, [reset]);
  }
}
async function financial() {
  await guard('/admin/financials');
  const Financial = load('app/admin/financials/page.tsx');
  process.env.NODE_ENV = 'production';
  for (role of ['admin', 'supervisor', 'employee', 'guest']) {
    const gate = await Financial().catch(e => e.message);
    verify(gate === 'not-found', 'Production feature gate', 'Server page returns not-found before accessing data.');
  }
  process.env.NODE_ENV = 'development';
  for (role of ['employee', 'editor', 'board', 'guest']) {
    const gate = await Financial().catch(e => e.message);
    verify(gate === 'redirect:/lounge/login?next=/admin/financials', 'Non-admin denied', 'Server component with synthetic roles.');
  }
  const fin = '/api/admin/financials/',
    requestUrl = fin + 'access-requests',
    docUrl = fin + 'documents';
  const note = 'Actual financial review component, local synthetic responses, no provider calls';
  let docs = [],
    request,
    report,
    bad = false,
    fail = false,
    last;
  fetchLocal = async (url, method, options) => {
    if (fail) throw Error('offline');
    if (bad) return Response.json({
      error: 'Test reject'
    }, {
      status: 403
    });
    if (method === 'GET') {
      if (url === requestUrl) return Response.json({
        requests: request ? [request] : []
      });
      if (url === docUrl) return Response.json({
        documents: docs
      });
      if (url === fin + 'audit-events') return Response.json({
        auditEvents: [{
          id: 'event',
          requestId: 'R1',
          eventType: 'Test record'
        }]
      });
      if (url === fin + 'accuracy-reports') return Response.json({
        reports: [report]
      });
      if (url === '/api/financials/documents/catalog') return Response.json({
        documents: [{
          id: 'D1',
          title: 'Fake PDF'
        }, {
          id: 'D2',
          title: 'Other PDF'
        }]
      });
    }
    if (url === docUrl) {
      docs = [{
        id: 'D1',
        title: options.body.get('title'),
        access: options.body.get('access'),
        version: '1',
        pageCount: 1,
        reportingPeriod: 'fixture'
      }];
      return Response.json({
        document: docs[0]
      });
    }
    if (url === docUrl + '/D1') {
      docs[0].archivedAtUtc = JSON.parse(options.body).archived ? '2026-01-01' : null;
      return Response.json({
        document: docs[0]
      });
    }
    if (url.startsWith(requestUrl + '/R1/')) {
      last = JSON.parse(options.body);
      request.status = {
        approve: 'approved',
        deny: 'denied',
        revoke: 'revoked',
        expire: 'expired'
      }[url.split('/').at(-1)];
      return Response.json({
        request
      });
    }
    if (url === fin + 'accuracy-reports/A1') {
      Object.assign(report, JSON.parse(options.body));
      return Response.json({
        report
      });
    }
    if (url === fin + 'reset') {
      request = null;
      return Response.json({
        ok: true
      });
    }
    throw Error('Unexpected synthetic route');
  };
  for (role of ['supervisor', 'admin']) {
    request = {
      id: 'R1',
      fullLegalName: 'Synthetic applicant',
      verifiedEmail: 'applicant@example.test',
      status: 'pending',
      selectedDocIds: ['D1'],
      approvedDocIds: [],
      requestVersion: 1,
      flags: ['fixture'],
      agreementFilename: 'fixture.pdf'
    };
    report = {
      id: 'A1',
      status: 'Received',
      reporterEmail: 'fixture@example.test',
      documentTitle: 'Test report',
      sourceUrl: '/fixture',
      flags: [],
      activity: [],
      upload: true,
      reviewerNote: '',
      resolution: ''
    };
    docs = [];
    const tree = await Financial();
    await mount(() => tree);
    verify(has('No administrator-uploaded documents') && has('1 shown'), 'Development-only empty library and request loaded', note);
    await clickBtn('Activate privacy shield');
    verify(!!css('[role=dialog]'), 'Manual privacy shield', note, ['Activate privacy shield']);
    await act(async () => w.dispatchEvent(new Event('focus')));
    await clickBtn('Return to sensitive content');
    verify(!css('[role=dialog]'), 'Dismiss shield in foreground', note, ['Return to sensitive content']);
    await clickBtn('Add PDF');
    await clickBtn('Publish document');
    verify(css('form:invalid') && docs.length === 0, 'Prevent incomplete PDF submission', note, ['Add PDF', 'Publish document']);
    await select(css('select[name=access]'), 'public_form_990');
    verify(css('[name=taxYear]').required && css('[name=filingYear]').required, 'Form 990 requires both years', note, ['Public Form 990']);
    await clickBtn('Cancel');
    verify(!css('form'), 'Cancel document upload', note, ['Cancel']);
    await clickBtn('Add PDF');
    await select(css('select[name=access]'), 'restricted');
    for (const [name, val] of [['title', 'Synthetic PDF'], ['reportingPeriod', '2026'], ['version', '1'], ['publicationDate', '2026-01-01']]) await type(css('[name=' + name + ']'), val);
    await select(css('select[name=category]'), 'Audit');
    await act(async () => user.upload(css('input[type=file]'), new w.File(['synthetic'], 'fixture.pdf', {
      type: 'application/pdf'
    })));
    // jsdom does not add a user-event File to the browser's native validation model.
    // Exercise the actual submit handler with a synthetic submit after file selection.
    const upload = async () => act(async () => {
      const form = css('form');
      for (let i = 0; i < 2; i++) form.dispatchEvent(new w.Event('submit', {
        bubbles: true,
        cancelable: true
      }));
    });
    verify(css('input[type=file]').files.length === 1, 'Synthetic PDF selection', 'jsdom file list only, no filesystem chooser.', ['PDF file']);
    fail = true;
    await upload();
    fail = false;
    verify(has('Action not confirmed') && !button('Publish document').disabled, 'Retry after upload transport failure', note, ['Publish document']);
    const n = count(docUrl, 'POST');
    await upload();
    verify(count(docUrl, 'POST') === n + 1 && has('was added') && docs.length === 1, 'One synthetic form POST after file selection', note, ['Publish document']);
    for (const action of ['Archive', 'Restore']) {
      const before = count(docUrl + '/D1', 'PATCH');
      await twice(button(action));
      verify(count(docUrl + '/D1', 'PATCH') === before + 1 && has(action === 'Archive' ? 'was archived' : 'was restored'), 'Document ' + action, note, [action]);
    }
    for (const link of all('a')) {
      await click(link);
      verify(logged.at(-1) === link.getAttribute('href') && !!logged.at(-1), 'Trigger ' + name(link), 'Intercepted link only, no external navigation.', [name(link)]);
    }
    const search = css('input[placeholder^=Name]');
    await type(search, 'missing');
    verify(has('0 shown'), 'Nonmatching request filter', note, ['Name, email, request ID, or document']);
    await type(search, 'Fake PDF');
    verify(has('1 shown'), 'Search requested title', note, ['Name, email, request ID, or document']);
    const filters = all('.financials-admin-toolbar select');
    await select(filters[0], 'approved');
    verify(has('0 shown'), 'Filter by status', note, ['Status filter']);
    await select(filters[0], 'all');
    await select(filters[1], 'D2');
    verify(has('0 shown'), 'Filter by document', note, ['Document filter']);
    await select(filters[1], 'all');
    for (const d of all('details')) {
      const summary = css('summary', d);
      await click(summary);
      verify(d.open, 'Open ' + name(summary), note, [name(summary)]);
    }
    const box = css('input[type=checkbox]');
    await click(box);
    verify(!box.checked, 'Uncheck approval document', note, ['Approve documents']);
    await click(box);
    await type(css('input[type=datetime-local]'), '2028-03-10T15:00');
    await type(css('.financials-admin-decision input:not([type])'), 'test note');
    for (const action of ['Approve', 'Revoke', 'Deny', 'Expire']) {
      const url = requestUrl + '/R1/' + action.toLowerCase(),
        before = count(url, 'POST');
      await twice(button(action));
      verify(count(url, 'POST') === before + 1 && has('R1 is now') && last.reviewReason === 'test note' && (action !== 'Approve' || last.expirationAtUtc === '2028-03-10T15:00:00.000Z'), 'Validate ' + action + ' request and UTC timestamp', note, [action]);
    }
    await select(css('.financials-admin-request select'), 'Under review');
    await type(all('textarea')[0], 'fixture');
    await type(all('textarea')[1], 'review');
    await twice(button('Save review'));
    verify(report.status === 'Under review' && report.reviewerNote === 'fixture' && report.resolution === 'review' && has('A1 is now'), 'Save review note and resolution', note, ['Save review']);
    const clickAnchor = w.HTMLAnchorElement.prototype.click;
    let exported;
    w.HTMLAnchorElement.prototype.click = function () {
      exported = [this.href, this.download];
    };
    await clickBtn('Export audit');
    w.HTMLAnchorElement.prototype.click = clickAnchor;
    verify(exported?.[0].startsWith('blob:') && exported[1] === 'financial-information-audit-events.json', 'Export audit to local blob', note, ['Export audit']);
    bad = true;
    await clickBtn('Refresh');
    bad = false;
    verify(has('Admin review is unavailable') && !has('Synthetic applicant') && !has('Synthetic PDF'), 'Clear stale private records after denied refresh', note, ['Refresh']);
    await clickBtn('Refresh');
    verify(has('Synthetic applicant'), 'Refresh recovers', note, ['Refresh']);
    await twice(button('Reset requests'));
    verify(!has('Synthetic applicant') && has('Development request data reset'), 'Clear synthetic data only', note, ['Reset requests']);
  }
}
(async () => {
  const suites = {
    shell,
    logout,
    pdf,
    editor,
    game,
    inventory,
    dev,
    financial
  };
  if (!Object.hasOwn(suites, command)) throw Error('Choose a suite: ' + Object.keys(suites).join(', '));
  await suites[command]();
  if (renderedRoot) await act(async () => renderedRoot.unmount());
  w.close();
  save();
  console.log(command, results.length, 'failed', results.filter(r => !r.pass).length);
  process.exit(results.length && results.every(r => r.pass) ? 0 : 1);
})();
