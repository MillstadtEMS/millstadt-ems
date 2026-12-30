// Isolated role navigation, keyboard, session, sign-in and dashboard controls.
// Run at the repository root with temporary test-only dependencies.
//   dir=$(mktemp -d)
//   npm install --ignore-scripts --no-save --prefix "$dir" jsdom@31.3.0 @testing-library/user-event@14.6.15
//   NODE_PATH="$dir/node_modules" node scripts/test-portal-controls.cjs
// Optional first argument receives a JSON result file. All network calls and routes are mocked.
// Dialog and display mocks check component behavior only. Use a browser for layout and native focus.
const fs = require('fs'), path = require('path'), moduleApi = require('module'), { createRequire } = moduleApi;
const site = path.resolve(__dirname, '..');
process.chdir(site);
const from = createRequire(path.join(site, 'package.json'));
const { JSDOM, VirtualConsole } = require('jsdom');
// Navigation is recorded by the router mock. JSdom cannot change documents.
const virtualConsole = new VirtualConsole();
virtualConsole.on('jsdomError', e => { if (!e.message.includes('navigation to another Document'))
    throw e; });
const jsdom = new JSDOM('<!doctype html><html><body><div class="board-root" id="root"></div></body></html>', { url: 'https://fixture.invalid/', pretendToBeVisual: true, virtualConsole });
const w = jsdom.window;
for (const n of ['window', 'document', 'navigator', 'FormData', 'localStorage', 'sessionStorage', 'HTMLElement', 'HTMLDialogElement', 'MutationObserver', 'Node', 'Element', 'Event', 'MouseEvent', 'KeyboardEvent', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'])
    Object.defineProperty(global, n, { value: w[n], configurable: true, writable: true });
global.IS_REACT_ACT_ENVIRONMENT = true;
const nodeClear = global.clearInterval;
global.clearInterval = id => typeof id === 'number' ? w.clearInterval(id) : nodeClear(id);
w.matchMedia = (query) => ({ matches: query.includes('min-width') ? w.innerWidth >= 900 : w.innerWidth < 700, media: query, addEventListener() { }, removeEventListener() { }, addListener() { }, removeListener() { } });
w.HTMLDialogElement.prototype.showModal = function () { this.open = true; this.querySelector('button')?.focus(); };
w.HTMLDialogElement.prototype.close = function () { this.open = false; };
w.HTMLElement.prototype.getClientRects = function () { return this.isConnected ? [{}] : []; };
const React = from('react'), { createRoot } = from('react-dom/client'), { act, createElement: h } = React;
const user = require('@testing-library/user-event').default.setup({ document: w.document, delay: null });
const logged = [], requests = [], results = [];
let pagePath = '/board', role = 'guest', width = 1440, renderedRoot = null;
const redirect = target => logged.push(target);
const router = { push: redirect, replace: redirect, refresh() { } };
const nav = { usePathname: () => pagePath, useRouter: () => router, useSearchParams: () => new URLSearchParams() };
const mockLink = React.forwardRef(function FixtureLink({ href, children, onClick, prefetch, ...props }, ref) { void prefetch; return h('a', { ...props, ref, href, onClick: e => { onClick?.(e); e.preventDefault(); logged.push(href); } }, children); });
const mockImage = ({ src, alt, width, height }) => h('img', { src: typeof src === 'string' ? src : src.src, alt, width, height });
const nativeLoad = moduleApi._load;
moduleApi._load = function (id, ...args) {
    if (id === 'next/navigation')
        return nav;
    if (id === 'next/link')
        return mockLink;
    if (id === 'next/image')
        return mockImage;
    if (id.endsWith('.css'))
        return {};
    return nativeLoad.call(this, id, ...args);
};
const calls = { '/api/board/logout': { ok: true }, '/api/lounge/me': { employee: { mustChangePassword: false } }, '/api/lounge/me/required-acks': { count: 0 }, '/api/lounge/messages': { conversations: [{ unreadCount: 2 }] }, '/api/lounge/notifications': { unread: 3, notifications: [] }, '/api/admin/forms': { registry: [{ label: 'Leave request', id: 'leave_request' }] }, '/api/lounge/form-requests': { catalog: [{ label: 'Leave request', id: 'leave_request' }] }, '/api/admin/submissions': [{ formType: 'Employment Application', total: 2, unread: 1 }] };
const errors = new Set();
global.fetch = w.fetch = async (url, opts = {}) => { requests.push([url, opts.method || 'GET']); if (errors.has(url))
    return Response.json({ error: 'Synthetic error' }, { status: 400 }); return Response.json(calls[url] || {}); };
w.document.addEventListener('click', ev => { const anchor = ev.target.closest('a'); if (anchor && !ev.defaultPrevented) {
    ev.preventDefault();
    logged.push(anchor.getAttribute('href'));
} });
const load = file => from('tsx/cjs/api').require(path.join(site, file), __filename).default;
const Board = load('components/board/BoardAppShell.tsx'), Lounge = load('components/lounge/LoungeShell.tsx'), Timer = load('components/board/SessionTimeoutGuard.tsx');
const css = (s, c = document) => c?.querySelector(s), all = (s, c = document) => [...c.querySelectorAll(s)];
const delay = ms => new Promise(r => setTimeout(r, ms)), quiet = async (ms = 1) => act(async () => { await delay(ms); });
const key = async (el, k) => act(async () => { el.focus(); await user.keyboard(k); });
const click = async (el) => act(async () => { el.click(); });
const name = el => el?.getAttribute('aria-label') || el?.getAttribute('title') || el?.textContent.trim().replace(/\s+/g, ' ').slice(0, 65);
function verify(condition, task, target = '') {
    const item = { role, screen: width, route: pagePath, task, target, pass: !!condition };
    results.push(item);
    if (!item.pass)
        console.log('FAILED', JSON.stringify(item));
}
async function mount(component, props) {
    if (renderedRoot)
        await act(async () => renderedRoot.unmount());
    localStorage.clear();
    sessionStorage.clear();
    w.innerWidth = width;
    renderedRoot = createRoot(css('#root'));
    await act(async () => renderedRoot.render(h(component, props)));
    await quiet(20);
}
async function activateLinks(parent, kind) {
    for (const a of all('a[href]', parent)) {
        const target = a.getAttribute('href'), before = logged.length;
        await click(a);
        verify(logged.length === before + 1 && logged.at(-1) === target && !!target && !target.startsWith('javascript:'), kind + ' / ' + name(a), target);
    }
}
async function boardTest(r, size) {
    role = r;
    pagePath = '/board';
    width = size;
    const isAdmin = r === 'admin', fire = r === 'fire_board', isPresident = r === 'ems_president';
    const settings = { user: { id: 'sample', username: 'sample', firstName: 'Test', lastName: 'Member', role, photoUrl: null, officerTitle: null }, isAdmin, showBriefings: !fire, showMeetings: !fire, showRequests: fire || isAdmin || isPresident, showReferendum: !fire, canManageFireAccess: isAdmin || isPresident };
    await mount(Board, settings);
    const side = css('.board-side'), expected = ['/board', '/board/settings', ...(fire ? [] : ['/board/meetings', '/board/briefings', '/board/referendum', '/board/documents']), ...(settings.showRequests ? ['/board/requests'] : []), ...(settings.canManageFireAccess ? ['/board/admin/visibility'] : []), ...(isAdmin ? ['/board/admin', '/board/admin/appearance'] : [])];
    const sideLinks = new Set(all('a', side).map(a => a.getAttribute('href')));
    verify([...sideLinks].every(t => expected.includes(t)) && expected.every(t => sideLinks.has(t)), 'Role-filtered sidebar');
    await activateLinks(side, 'Board sidebar');
    await activateLinks(css('.board-bottom-nav'), 'Board quick links');
    const collapse = css('.board-collapse');
    await key(collapse, '{Enter}');
    verify(name(collapse) === 'Expand sidebar', 'Expand control after keyboard collapse');
    await key(collapse, ' ');
    verify(name(collapse) === 'Collapse sidebar', 'Restore sidebar with space');
    for (const title of ['Dark', 'Light', 'Automatic']) {
        const button = css('button[title="' + title + '"]');
        await click(button);
        verify(button.getAttribute('aria-pressed') === 'true' && css('.board-root').getAttribute('data-b-theme') === (title === 'Automatic' ? null : title.toLowerCase()), 'Appearance ' + title);
    }
    const trigger = css('.board-search-trigger');
    await key(trigger, '{Control>}k{/Control}');
    await quiet(55);
    const query = css('.board-command-search input');
    verify(!!query && document.activeElement === query, 'Keyboard search receives focus');
    await act(async () => user.type(query, 'no-match-123'));
    verify(!!css('.board-command .board-empty'), 'Empty search feedback');
    await act(async () => user.clear(query));
    verify(all('.board-command-row').every(a => expected.includes(a.getAttribute('href'))), 'Search results restricted by role');
    await key(query, '{Escape}');
    verify(!css('.board-command'), 'Escape closes search');
    await click(trigger);
    const result = css('.board-command-row');
    await click(result);
    verify(!css('.board-command') && logged.at(-1) === '/board', 'Search result routes home and closes');
    const open = css('button[aria-label="Open navigation"]');
    await click(open);
    verify(!!css('.board-drawer'), 'Open mobile drawer');
    const mobileTargets = all('.board-drawer a').map(a => a.getAttribute('href'));
    for (const target of mobileTargets) {
        const a = all('.board-drawer a').find(el => el.getAttribute('href') === target);
        const before = logged.length;
        await click(a);
        verify(!css('.board-drawer') && logged.length === before + 1 && logged.at(-1) === target, 'Board drawer link closes and routes', target);
        await click(open);
    }
    const close = css('button[aria-label="Close navigation"]');
    if (close) {
        await click(close);
        verify(!css('.board-drawer'), 'Close mobile drawer');
    }
    await click(open);
    await key(css('button[aria-label="Close navigation"]'), '{Escape}');
    verify(!css('.board-drawer'), 'Escape closes mobile drawer');
    if (css('.board-drawer'))
        await click(css('button[aria-label="Close navigation"]'));
    const details = css('.board-account');
    await click(css('summary', details));
    verify(details.open, 'Open account menu');
    await activateLinks(details, 'Board account');
    await click(css('button[aria-label="Sign out"]', details));
    verify(logged.at(-1) === '/board/login' && requests.at(-1)[0] === '/api/board/logout', 'Board sign-out routes to sign-in');
}
async function loungeTest(r, size, adminMode = false) {
    role = r;
    pagePath = adminMode ? '/admin/forms' : '/lounge/forms';
    width = size;
    await mount(Lounge, { me: { firstName: 'Test', lastName: 'Account', isAdmin: r !== 'employee', canViewAnalytics: r === 'supervisor' } });
    const side = css('.lounge-sidebar-desktop'), bottom = css('.lounge-bottom-nav');
    verify(!!css('a[href="/admin"]', side) === (r !== 'employee') && (!adminMode || !!css('a[href="/lounge"]', side)), 'Admin switch role');
    await activateLinks(bottom, 'Lounge quick links');
    const sections = all('.lounge-nav-group > h2 > button', side);
    verify(sections.length > 0, 'Menu sections');
    let analytics = false;
    for (const heading of sections) {
        if (heading.getAttribute('aria-expanded') === 'false')
            await key(heading, '{Enter}');
        const panel = document.getElementById(heading.getAttribute('aria-controls'));
        verify(heading.getAttribute('aria-expanded') === 'true' && !panel.hidden, 'Open section ' + name(heading));
        verify(all('.lounge-nav-group > h2 > button[aria-expanded=true]', side).length === 1, 'One active section ' + name(heading));
        if (css('a[href="/admin/analytics"]', panel))
            analytics = true;
        await activateLinks(panel, 'Lounge section');
        for (const nested of all('h3 button', panel)) {
            await key(nested, ' ');
            await quiet(5);
            const inner = document.getElementById(nested.getAttribute('aria-controls'));
            verify(inner && !inner.hidden && all('a', inner).length > 0, 'Open submenu ' + name(nested));
            await activateLinks(inner, 'Lounge nested links');
            await key(nested, '{Escape}');
            verify(inner.hidden && document.activeElement === nested, 'Escape restores submenu focus ' + name(nested));
        }
        await key(heading, '{Escape}');
        verify(panel.hidden && document.activeElement === heading, 'Escape restores section focus ' + name(heading));
    }
    verify(analytics === (r === 'supervisor' && adminMode), 'Analytics entitlement');
    for (const label of ['Desktop', 'Auto']) {
        const b = all('button', side).find(x => x.textContent.trim() === label);
        if (b) {
            await click(b);
            verify(document.documentElement.getAttribute('data-lounge-view') === (label === 'Desktop' ? 'desktop' : null), 'View ' + label);
        }
    }
    verify(!!css('form[action="/api/lounge/logout"][method="post"]'), 'Sign out posts to correct route');
    if (size === 1440)
        return;
    // JSdom does not evaluate @media, so explicitly expose the mobile bar when emulating a phone.
    const mobileStyles = document.createElement('style');
    mobileStyles.textContent = '#root .lounge-mobile-bar,#root .lounge-bottom-nav{display:flex!important}';
    document.head.append(mobileStyles);
    const open = css('button[aria-label="Open lounge menu"]');
    await click(open);
    const drawer = css('.lounge-mobile-drawer');
    verify(drawer.open && open.getAttribute('aria-expanded') === 'true', 'Open crew menu');
    for (const label of ['Desktop', 'Auto']) {
        const b = all('button', drawer).find(x => x.textContent.trim() === label);
        if (b) {
            await click(b);
            verify(document.documentElement.getAttribute('data-lounge-view') === (label === 'Desktop' ? 'desktop' : null), 'View ' + label);
        }
    }
    await act(async () => drawer.dispatchEvent(new w.Event('cancel', { cancelable: true })));
    await quiet(32);
    verify(!drawer.open && open.getAttribute('aria-expanded') === 'false' && document.activeElement === open, 'Cancel restores crew menu focus');
    const more = css('button', bottom);
    await key(more, '{Enter}');
    verify(drawer.open, 'More opens navigation');
    if (!drawer.open)
        await click(more);
    const close = css('button.lounge-drawer-close', drawer);
    if (close)
        await click(close);
    await quiet(32);
    verify(!drawer.open && document.activeElement === more, 'Close restores More tab focus');
    mobileStyles.remove();
    verify(!!css('form[action="/api/lounge/logout"][method="post"]'), 'Sign out posts to correct route');
}
async function timerTest() {
    role = 'ems_board';
    pagePath = '/board';
    width = 1440;
    const before = requests.filter(x => x[0] === '/api/board/logout').length;
    const native = Date.now;
    let now = 1800000000000;
    Date.now = () => now;
    try {
        await mount(Timer, {});
        const jump = async (sec) => { now += sec * 1000; await act(async () => document.dispatchEvent(new w.Event('visibilitychange'))); };
        await jump(1679);
        verify(!css('.board-session-warning'), 'No warning at 27:59');
        await jump(1);
        verify(css('.board-session-warning')?.textContent.includes('120 seconds'), 'Warning at 28:00');
        await jump(60);
        verify(css('.board-session-warning')?.textContent.includes('60 seconds'), 'Warning persists at 29:00');
        await click(css('.board-session-warning button'));
        verify(!css('.board-session-warning') && requests.at(-1)[0] === '/api/board/session/refresh', 'Explicit renewal resets clock');
        await jump(1799);
        verify(css('.board-session-warning')?.textContent.includes('1 seconds'), 'Final second after renewal');
        await jump(1);
        await jump(30);
        verify(requests.filter(x => x[0] === '/api/board/logout').length === before + 1, 'One logout after timeout, no repeat on visibility');
    }
    finally {
        Date.now = native;
    }
}
async function crewLogin() {
    role = 'employee';
    pagePath = '/lounge/login';
    width = 390;
    const Login = load("app/lounge/login/page.tsx");
    const login = '/api/lounge/login', verifyPath = '/api/lounge/verify-2fa';
    const byText = (text) => all('button').find(b => name(b) === text);
    const enter = async (el, value) => act(async () => { await user.clear(el); await user.type(el, value); });
    const times = endpoint => requests.filter(r => r[0] === endpoint).length;
    const submit = () => click(css('form button[type="submit"]'));
    w.history.replaceState({}, '', '/lounge/login?next=/lounge/forms');
    await mount(Login, {});
    const count = times(login);
    await submit();
    verify(times(login) === count, 'Required sign-in fields prevent empty submission');
    await enter(css('#lounge-username'), 'synthetic');
    await enter(css('#lounge-password'), 'synthetic');
    errors.add(login);
    await submit();
    verify(!!css('[role=alert]') && times(login) === count + 1, 'Invalid credential feedback');
    errors.delete(login);
    calls[login] = { step: 'verify_sms', canUseTotp: true };
    await act(async () => { const button = css('form button[type="submit"]'); button.click(); button.click(); });
    verify(!!css('input[inputmode=numeric]') && times(login) === count + 2, 'One request for a rapid repeated credential submission');
    await click(byText('Resend code'));
    verify(times('/api/lounge/sms-login-code/send') === 1, 'Resend code uses one mocked request');
    await click(byText('Use authenticator app instead'));
    verify(times(verifyPath) === 1 && !byText('Resend code'), 'Switch from SMS to authenticator');
    await click(byText('← Back'));
    verify(!!css('#lounge-username'), 'Return to credentials');
    await enter(css('#lounge-password'), 'synthetic');
    calls[login] = { step: 'verify_2fa' };
    await submit();
    const code = css('input[inputmode=numeric]');
    await enter(code, 'abc12345');
    verify(code.value === '12345' && css('button[type=submit]').disabled, 'Code length and character validation');
    await enter(code, '123456');
    await click(css('input[type=checkbox]'));
    verify(css('input[type=checkbox]').checked, 'Trust private device toggle');
    errors.add(verifyPath);
    await submit();
    verify(!!css('[role=alert]') && times(verifyPath) === 2, 'Invalid code remains on screen');
    errors.delete(verifyPath);
    await submit();
    verify(logged.at(-1) === '/lounge/forms' && times(verifyPath) === 3, 'Successful second factor resumes internal route');
    w.history.replaceState({}, '', '/');
}
async function adminHome() {
    role = 'admin';
    pagePath = '/admin';
    width = 1440;
    const Admin = load('app/admin/page.tsx');
    Object.assign(calls, {
        '/api/admin/testimonials': [], '/api/admin/bulletin': [], '/api/admin/announcements': [], '/api/cad/log': [],
        '/api/inventory/items': [], '/api/admin/applicants': { counts: { Applied: 0 } },
        '/api/admin/submissions': [], '/api/admin/game-scores?count=1': { waiting: 0 },
    });
    errors.add('/api/admin/submissions');
    await mount(Admin, {});
    verify(!!css('.admin-problem') && !document.body.textContent.includes('No items waiting.'), 'Unread totals unavailable instead of incorrectly clear');
    errors.clear();
    await click(css('.admin-problem button'));
    verify(!css('.admin-problem') && document.body.textContent.includes('No items waiting.'), 'Retry shows confirmed empty queues');
    verify(all('.admin-directory a').length === 16, 'All admin tools remain available');
    await activateLinks(css('.admin-home'), 'Admin dashboard');
    calls['/api/admin/submissions'] = [{ formType: 'Ride Along Request', unread: 2 }];
    await mount(Admin, {});
    verify(css('.admin-inbox p').textContent === '2 items waiting', 'Submitted request counts are not double-counted');
}
async function crewWidgets() {
    role = 'employee';
    width = 390;
    pagePath = '/lounge';
    const Forms = load('components/lounge/PendingFormsWidget.tsx'), Polls = load('components/lounge/PollsWidget.tsx'), Passkey = load('components/lounge/PasskeyPrompt.tsx');
    errors.add('/api/lounge/forms');
    await mount(Forms, {});
    verify(!!css('[role=alert]'), 'Pending forms retry on failure');
    errors.clear();
    calls['/api/lounge/forms'] = { pending: [{ id: 'test', formLabel: 'Test form' }] };
    await click(css('button'));
    await activateLinks(document, 'Pending form after retry');
    verify(logged.at(-1) === '/lounge/forms/test', 'Assigned form destination');
    w.PublicKeyCredential = class {
    };
    await mount(Passkey, {});
    const button = label => all('button').find(b => name(b) === label);
    await click(button('Not now'));
    verify(!css('button') && !localStorage.length, 'Snooze does not persist');
    await mount(Passkey, {});
    errors.add('/api/lounge/webauthn/register-start');
    await click(button('Enable'));
    verify(!!css('[role=status]') && !button('Enable').disabled, 'Failed passkey registration is retryable');
    errors.clear();
    await click(button("Don't ask again"));
    verify(!css('button') && localStorage.getItem('lounge.passkeyDismissed') === '1', 'Persist passkey prompt dismissal');
    delete w.PublicKeyCredential;
    calls['/api/lounge/polls'] = { polls: [{ id: 'sample', title: 'Synthetic poll', open: true, myResponse: null, kind: 'single_choice', options: [{ id: 'a', label: 'Option A' }, { id: 'b', label: 'Option B' }], responseCount: 0, totalEligible: 1 }] };
    await mount(Polls, {});
    await click(button('Submit response'));
    verify(!!css('[role=alert]'), 'Poll requires a choice');
    await click(button('Option A'));
    await click(button('Option B'));
    verify(all('button[aria-pressed=true]').length === 1, 'Poll replaces single selection');
    errors.add('/api/lounge/polls/sample/respond');
    await click(button('Submit response'));
    verify(!!css('[role=alert]') && !button('Submit response').disabled, 'Failed poll retains selection and accepts retry');
    errors.clear();
    await click(button('Submit response'));
    verify(!!css('[role=status]') && !button('Submit response'), 'Poll confirmation');
}
async function homeShortcuts() {
    role = 'employee';
    width = 390;
    pagePath = '/lounge';
    const sample = { id: 'sample', firstName: 'Test', lastName: 'Account', isAdmin: false, username: 'sample' };
    // Render the server page using a local staff fixture. Embedded live widgets
    // mount separately so this test doesn't depend on a database or live feed.
    const previousLoad = moduleApi._load;
    moduleApi._load = function (id, ...args) {
        if (id === '@/lib/lounge/auth')
            return { currentEmployeeForPasswordChange: async () => sample };
        if (id === '@/lib/lounge/employees')
            return { getEmployee: async () => sample };
        if (id === '@/lib/lounge/certs')
            return { expiringCertsForEmployee: async () => [{ id: 'test', status: 'expired', certTypeName: 'Test credential' }] };
        if (id === '@/lib/lounge/acks')
            return { listAcksForViewer: async () => [{ requiresAcknowledgment: true, title: 'Test notice', createdAt: new Date().toISOString() }] };
        if (id === '@/lib/lounge/birthdays')
            return { listTodaysBirthdays: async () => [] };
        if (id.startsWith('@/components/lounge/') && !id.endsWith('LoungeShell'))
            return () => null;
        return previousLoad.call(this, id, ...args);
    };
    const Home = load('app/lounge/page.tsx');
    moduleApi._load = previousLoad;
    const view = await Home();
    await mount(() => view, {});
    const shortcuts = css('.mas-station-links');
    const targets = ['/api/lounge/sso/truckcheck', '/api/lounge/sso/inventory', '/lounge/messages', '/lounge/acks', '/lounge/forms', '/lounge/certs', '#station-wall', '#station-today'];
    const anchors = all('a', shortcuts);
    verify(targets.length === anchors.length && targets.every((href, i) => anchors[i].getAttribute('href') === href && css('svg', anchors[i])), 'The first 8 shortcuts route in crew priority order with icons');
    await activateLinks(shortcuts, 'Shift task');
    verify(css('.mas-cert-strip-title')?.textContent.includes('expired') && css('.mas-station-links strong')?.textContent === '1', 'Required credential and acknowledgment warnings');
    await activateLinks(css('.mas-cert-strip'), 'Credential action');
    await activateLinks(css('.mas-home-rail'), 'Today');
}
(async () => {
    await crewLogin();
    await adminHome();
    await crewWidgets();
    await homeShortcuts();
    for (const r of ['admin', 'ems_president', 'ems_board', 'submitter', 'audit_reviewer', 'fire_board'])
        for (const size of [1440, 390])
            await boardTest(r, size);
    for (const r of ['employee', 'admin', 'supervisor'])
        for (const size of [1440, 390]) {
            await loungeTest(r, size);
            if (r !== 'employee')
                await loungeTest(r, size, true);
        }
    await timerTest();
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(async () => {
    if (renderedRoot)
        await act(async () => renderedRoot.unmount());
    if (process.argv[2])
        fs.writeFileSync(process.argv[2], JSON.stringify(results, null, 2));
    if (results.some(item => !item.pass))
        process.exitCode = 1;
    console.log(results.filter(r => r.pass).length + '/' + results.length);
    jsdom.window.close();
});
