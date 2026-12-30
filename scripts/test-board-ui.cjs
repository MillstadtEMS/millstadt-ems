// Run with jsdom@31 on NODE_PATH via node --import tsx --test scripts/test-board-ui.cjs
// Simulates dialog open/cancel, Next navigation and HTTP. No network or external records.
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { window } = new JSDOM('<div class="board-root"><div id="root"></div></div>', { url: 'https://localhost/board', pretendToBeVisual: true });
Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
for (const key of ['Node', 'Element', 'HTMLElement', 'MutationObserver', 'requestAnimationFrame', 'cancelAnimationFrame'])
  globalThis[key] = window[key];
window.matchMedia = () => ({ matches: false, addEventListener() { }, removeEventListener() { } });
window.innerWidth = 390;
if (!window.HTMLDialogElement.prototype.showModal) {
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  window.HTMLDialogElement.prototype.close = function () { this.open = false; };
}
const { act, createElement: h } = require('react');
const { createRoot } = require('react-dom/client');

function mock(path, exports) { const id = require.resolve(path); require.cache[id] = { id, loaded: true, exports }; }
let route = '/board', refreshes = 0;
const router = { replace: path => { route = path; }, refresh: () => refreshes++, push: path => { route = path; } };
mock('next/navigation', { usePathname: () => route, useRouter: () => router });
mock('next/link', ({ children, onClick, ...props }) => h('a', { ...props, onClick: e => { e.preventDefault(); onClick?.(e); } }, children));
const originalFetch = globalThis.fetch;
globalThis.fetch = async () => { throw Error("No network"); };
after(() => { globalThis.fetch = originalFetch; window.close(); });

function component(name) { return require('../components/board/' + name + '.tsx').default; }
const Shell = component('BoardAppShell'), Dashboard = component('BoardDashboard'), Editor = component('DashboardLayoutEditor'), Attendance = component('AttendanceControl'), Confirm = component('ConfirmAttendance');
const select = selector => document.querySelector(selector);
const click = async (node) => { assert.ok(node); await act(async () => node.click()); };
const keypress = async (node, key, opts = {}) => act(async () => node.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...opts })));
const byText = (text) => [...document.querySelectorAll('button')].find(b => b.textContent.includes(text));
const wait = async () => act(async () => { await new Promise(r => setTimeout(r, 25)); });
async function mount(t, Component, props) {
  const root = createRoot(document.getElementById('root'));
  t.after(() => act(() => root.unmount()));
  await act(async () => root.render(h(Component, props)));
  await wait();
  return root;
}
const shellProps = { user: { id: 'test', username: 'test', firstName: 'Test', lastName: 'Admin', officerTitle: null, role: 'admin', photoUrl: null }, isAdmin: true, canManageFireAccess: true, showMeetings: true, showBriefings: true, showReferendum: true, showRequests: true };

test('mobile navigation opens, wraps Tab both ways, closes on cancel or same route and returns focus', async (t) => {
  await mount(t, Shell, shellProps);
  assert.equal(select('.board-shell').dataset.deviceMode, 'phone');
  const trigger = select('.board-menu-button');
  await click(trigger);
  const first = select('dialog button'), last = [...document.querySelectorAll('dialog a')].at(-1);
  assert.equal(document.activeElement, first);
  await keypress(first, 'Tab', { shiftKey: true });
  assert.equal(document.activeElement, last);
  await keypress(last, 'Tab');
  assert.equal(document.activeElement, first);
  await act(async () => select('dialog').dispatchEvent(new window.Event('cancel')));
  assert.equal(select('dialog'), null);
  assert.equal(document.activeElement, trigger);
  await click(trigger);
  await keypress(select("dialog button"), "Escape");
  assert.equal(select("dialog"), null);
  assert.equal(document.activeElement, trigger);
  await click(trigger);
  await click(select('dialog [aria-current="page"]'));
  assert.equal(select('dialog'), null);
  assert.equal(document.activeElement, trigger);
});

test('board search respects permission switches, focuses input and restores trigger', async (t) => {
  await mount(t, Shell, { ...shellProps, isAdmin: false, showBriefings: false, showMeetings: false, showReferendum: false, canManageFireAccess: false });
  const trigger = select('.board-search-trigger');
  await click(trigger);
  const input = select('dialog input');
  assert.equal(document.activeElement, input);
  assert.deepEqual([...document.querySelectorAll('dialog a')].map(a => a.getAttribute('href')), ['/board', '/board/requests']);
  setInput(input, "unknown");
  assert.match(select('dialog [role=status]').textContent, /no results/);
  setInput(input, "Fire requests");
  assert.equal(document.querySelectorAll('dialog a').length, 1);
  await keypress(input, 'ArrowDown');
  assert.equal(document.activeElement, select('dialog a'));
  await click(select('dialog button'));
  assert.equal(document.activeElement, trigger);
  await keypress(trigger, 'k', { ctrlKey: true });
  await keypress(select('dialog input'), 'Enter');
  assert.equal(select('dialog'), null);
});

test('account appearance controls and Escape', async (t) => {
  await mount(t, Shell, { ...shellProps, children: h(component("BoardAppearanceControl")) });
  const summary = select('summary');
  await click(summary);
  for (const mode of ['Light', 'Dark', 'Automatic']) {
    const button = select('.board-account button[aria-label="' + mode + '"]');
    await click(button);
    assert.equal(button.getAttribute('aria-pressed'), 'true');
    assert.equal(select('main button[aria-label="' + mode + '"]').getAttribute("aria-pressed"), "true");
    assert.equal(select('.board-root').getAttribute('data-b-theme'), mode === 'Automatic' ? null : mode.toLowerCase());
  }
  await click(select('main button[aria-label="Dark"]'));
  assert.equal(select('.board-account button[aria-label="Dark"]').getAttribute("aria-pressed"), "true");
  await keypress(summary, 'Escape');
  assert.equal(select('details').open, false);
  assert.equal(document.activeElement, summary);
});

test('layout preference save, apply, order, density, hidden widgets, non-admin isolation and malformed data', async (t) => {
  const root = await mount(t, Editor);
  await click(select('[aria-label="Move Action queue up"]'));
  await click(select('[aria-label="Hide Budget workbook"]'));
  await click(byText('Compact'));
  for (const device of ["Mobile", "Tablet", "Desktop"]) {
    await click(select('button[title="' + device + ' preview"]'));
    assert.ok(select('.board-preview-frame.' + device.toLowerCase()));
  }
  await click(byText('Save draft'));
  assert.match(select('[role=status]').textContent, /saved/);
  assert.equal(window.localStorage.getItem('board_dashboard_layout_published'), null);
  await click(byText('Use layout'));
  assert.match(select('[role=status]').textContent, /updated/);
  const sections = Object.fromEntries(['next-meeting', 'action-queue', 'referendum', 'recent-activity'].map(k => [k, h('span', null, k)]));
  const render = async (editable) => {
    await act(async () => root.render(h(Dashboard, { editable, sections })));
    await wait();
    return [...document.querySelectorAll('.board-dashboard-sections span')].map(n => n.textContent);
  };
  assert.deepEqual(await render(true), ['action-queue', 'next-meeting', 'recent-activity']);
  assert.equal(select('.board-dashboard-sections').dataset.density, 'compact');
  assert.deepEqual(await render(false), Object.keys(sections));
  const stored = JSON.parse(window.localStorage.getItem('board_dashboard_layout_published'));
  stored.widgets.forEach(w => { w.visible = false; });
  window.localStorage.setItem('board_dashboard_layout_published', JSON.stringify(stored));
  assert.deepEqual(await render(true), []);
  assert.equal(select('.board-empty a').getAttribute('href'), '/board/admin/appearance');
  assert.deepEqual(await render(false), Object.keys(sections));
  window.localStorage.setItem('board_dashboard_layout_published', JSON.stringify({ widgets: [{ id: 'bad', visible: true }] }));
  assert.deepEqual(await render(true), Object.keys(sections));
});
for (const official of [true, false])
  test((official ? 'official' : 'planned') + ' attendance handles double click, rejected submissions, outages and recovery', async (t) => {
    const requests = [], send = [];
    refreshes = 0;
    t.mock.method(globalThis, 'fetch', async (url, params) => {
      requests.push({ url, payload: JSON.parse(params.body) });
      return new Promise((ok, no) => send.push({ ok, no }));
    });
    if (official) {
      await mount(t, Confirm, { meetingId: 99, members: [{ userId: 'test-1', name: 'Test', officerTitle: null, response: 'Attending', confirmedStatus: 'Present', arrival: '14:02', departure: '15:25' }] });
    }
    else
      await mount(t, Attendance, { meetingId: 99, current: 'No Response', canRespond: true });
    const btn = byText(official ? 'Save' : 'Attending');
    await act(async () => { btn.click(); btn.click(); });
    assert.equal(requests.length, 1);
    if (official)
      assert.deepEqual(requests[0].payload, { meetingId: 99, userId: 'test-1', status: 'Present', arrival: '14:02', departure: '15:25' });
    assert.equal(btn.disabled, true);
    await act(async () => send.shift().ok(Response.json({ error: 'Denied' }, { status: 403 })));
    assert.match(select('[role=alert]').textContent, /Denied/);
    assert.equal(btn.disabled, false);
    await click(btn);
    await act(async () => send.shift().no(Error('offline')));
    assert.match(select('[role=alert]').textContent, /Reload/);
    assert.equal(refreshes, 0);
    await click(btn);
    await act(async () => send.shift().ok(Response.json({ ok: true, response: 'Attending' })));
    assert.match(select('[role=status]').textContent, /Saved/);
    assert.equal(select('[role=alert]'), null);
    assert.equal(refreshes, 1);
  });

function setInput(node, value) {
  act(() => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(node, value);
    node.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
}

test('device breakpoints, sidebar persistence and one active link on nested pages', async (t) => {
  route = '/board/admin/appearance';
  window.innerWidth = 1440;
  t.after(() => { route = '/board'; window.innerWidth = 390; });
  await mount(t, Shell, shellProps);
  assert.equal(select('.board-shell').dataset.deviceMode, 'desktop');
  assert.equal(document.querySelectorAll('.board-side [aria-current=page]').length, 1);
  assert.equal(select('.board-side [aria-current=page]').getAttribute('href'), route);
  await click(select('.board-collapse'));
  assert.equal(window.localStorage.getItem('board_sidebar_collapsed'), '1');
  assert.equal(select('.board-collapse').getAttribute('aria-label'), 'Expand sidebar');
  await click(select('.board-collapse'));
  assert.equal(window.localStorage.getItem('board_sidebar_collapsed'), '0');
  window.innerWidth = 768;
  act(() => window.dispatchEvent(new window.Event('resize')));
  assert.equal(select('.board-shell').dataset.deviceMode, 'tablet');
  assert.equal(document.querySelectorAll('.board-tablet-nav a').length, 6);
  assert.equal(select('.board-tablet-nav [href^="/board/admin"]'), null);
  assert.equal(select('.board-tablet-nav button').textContent, 'More');
  assert.equal(select('.board-account .board-initials').textContent, 'TA');
  await click(select('.board-tablet-nav button'));
  assert.ok(select('dialog[open]'));
  assert.equal(document.querySelectorAll('dialog [href^="/board/admin"]').length, 3);
  await click(select('dialog button'));
  assert.equal(select('dialog'), null);
  assert.equal(document.activeElement, select('.board-tablet-nav button'));
});

test('board login preserves entered text through password reveal, prevents double submission and reports failure', async (t) => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, params) => {
    requests.push({ url, payload: JSON.parse(params.body) });
    return Response.json({ error: 'Synthetic failure' }, { status: 401 });
  });
  const Login = require('../app/board/login/page.tsx').default;
  await mount(t, Login);
  assert.equal(select('form').checkValidity(), false);
  setInput(select('#u'), 'test');
  setInput(select('#p'), 'test-only');
  await click(select('.board-password-toggle'));
  assert.equal(select('#p').type, 'text');
  assert.equal(select('#p').value, 'test-only');
  await click(select('.board-password-toggle'));
  assert.equal(select('#p').type, 'password');
  await act(async () => { select('.board-submit').click(); select('.board-submit').click(); });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, '/api/board/login');
  assert.equal(select('[role=alert]').textContent, 'Synthetic failure');
  assert.equal(select('.board-submit').disabled, false);
});

test('avatar initials leave photos, role insignia and explicit marks intact', async t => {
  const Avatar = component('BoardEmojiAvatar');
  const root = await mount(t, Avatar, {role: 'fire_board', initials: 'AA'});
  assert.ok(select('.board-agency-fire'));
  assert.equal(select('.board-initials').textContent, 'AA');
  await act(async () => root.render(h(Avatar, {photoUrl: '/synthetic.jpg', initials: 'AA'})));
  assert.equal(select('.board-emoji-photo img').getAttribute('src'), '/synthetic.jpg');
  assert.equal(select('.board-initials').textContent, 'AA');
  await act(async () => root.render(h(Avatar, {role: 'ems_board', emoji: 'X', initials: 'AA'})));
  assert.equal(select('.board-emoji-corner').textContent, 'X');
  assert.equal(select('.board-initials'), null);
  assert.ok(select('.board-agency-star'));
});

test('sign-out only navigates on confirmed server success and retries without duplicate requests', async t => {
  const previous = globalThis.fetch;
  const oldRoute = route;
  t.after(() => { globalThis.fetch = previous; route = oldRoute; });
  route = '/board/settings';
  await mount(t, component('LogoutButton'));
  const button = select('button');
  for (const failure of [
    () => { throw new Error('offline'); },
    () => Response.json({ error: 'test' }, { status: 503 }),
    () => Response.json({ ok: false }),
    () => new Response('<html>Sign in</html>'),
  ]) {
    globalThis.fetch = async () => failure();
    await click(button);
    assert.equal(route, '/board/settings');
    assert.match(select('[role=alert]').textContent, /Try again/);
    assert.equal(button.disabled, false);
  }
  const requests = [];
  let release;
  globalThis.fetch = (url, options) => {
    requests.push([url, options.method, options.redirect]);
    return new Promise(resolve => { release = resolve; });
  };
  const start = refreshes;
  await act(() => { button.click(); button.click(); });
  assert.equal(button.disabled, true);
  assert.equal(select('[role=alert]'), null);
  assert.deepEqual(requests, [['/api/board/logout', 'POST', 'error']]);
  await act(async () => { release(Response.json({ ok: true })); });
  assert.equal(refreshes, start + 1);
  assert.equal(route, '/board/login');
});

for (const [file, props, open, path] of [
  ['CalendarItemForm', {}, true, '/api/board/calendar'],
  ['FireMeetingRequestForm', { recipients: [] }, false, '/api/board/fire-requests'],
  ['QuestionForm', { meetingId: 4 }, true, '/api/board/meetings/question'],
]) test(file + ' locks repeated taps and waits for an acknowledged save', async t => {
  const previous = globalThis.fetch;
  t.after(() => { globalThis.fetch = previous; });
  await mount(t, component(file), props);
  if (open) await click(select('.board-submit'));
  const submit = select('.board-submit');
  const calls = [];
  let pending;
  globalThis.fetch = (url, options) => {
    calls.push([url, options.method]);
    return new Promise(resolve => { pending = resolve; });
  };
  await act(() => {submit.click();submit.click();});
  assert.deepEqual(calls, [[path, 'POST']]);
  assert.equal(submit.disabled,true);
  await act(async () => pending(Response.json({ok:false})));
  assert.equal(submit.disabled,false);
  assert.ok(select('[role=alert]'));
  globalThis.fetch = async () => {throw Error('offline');};
  await click(submit);
  assert.match(select('[role=alert]').textContent,/Network error/);
  globalThis.fetch = async () => Response.json({ok:true,id:1});
  await click(submit);
  assert.equal(select('[role=alert]'),null);
  assert.ok(select('[role=status]'));
});
