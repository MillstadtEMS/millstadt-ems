// Optional isolated DOM and PNG tests. Run from the repository root:
//   dir=$(mktemp -d)
//   npm install --ignore-scripts --no-save --prefix "$dir" jsdom@31.3.0 @napi-rs/canvas@0.1.85
//   NODE_PATH="$dir/node_modules" node --import tsx --test scripts/test-public-form-interaction.cjs
// No real network, authentication, storage, messaging or patient data.
const assert = require("node:assert/strict");
const { test, after } = require("node:test");
const { JSDOM } = require("jsdom");
const { resolveObjectURL } = require("node:buffer");
const { createCanvas, Image } = require("@napi-rs/canvas");
const { window } = new JSDOM('<div id="app"></div>', { url: "http://localhost/" });
after(() => window.close());
Object.assign(globalThis, { window, self: window, document: window.document, Image, IS_REACT_ACT_ENVIRONMENT: true });
for (const key of ["HTMLElement", "HTMLInputElement", "HTMLSelectElement", "HTMLTextAreaElement",
  "FormData", "File", "requestAnimationFrame", "cancelAnimationFrame", "MutationObserver",
  "HTMLParagraphElement", "HTMLLabelElement"]) {
  globalThis[key] = window[key] ?? (() => 1);
}

const { act, createElement } = require("react");
const { createRoot } = require("react-dom/client");
const { parsePublicFormSubmission } = require("../lib/security/public-form-schemas.ts");
const { parseEmploymentApplication } = require("../lib/security/employment-application-schema.ts");
const ApplicationForm = require("../app/careers/apply/ApplicationForm.tsx").default;

// Supply actual PNG pixels and a resizable layout rectangle for JSDOM.
const buffers = new WeakMap();
let width = 360;
function pixels(el) {
  const before = buffers.get(el);
  if (before && before.width === el.width && before.height === el.height) return before;
  const canvas = createCanvas(el.width, el.height);
  buffers.set(el, canvas);
  const ctx = canvas.getContext("2d");
  const drawImage = ctx.drawImage.bind(ctx);
  ctx.drawImage = (image, ...args) => drawImage(buffers.get(image) ?? image, ...args);
  return canvas;
}
Object.assign(window.HTMLCanvasElement.prototype, {
  setPointerCapture() {},
  getBoundingClientRect() { return { left: 0, top: 0, width, height: 170 }; },
  getContext() { return pixels(this).getContext("2d"); },
  toDataURL() { return pixels(this).toDataURL("image/png"); },
});
function hasInk(el) {
  const ctx = el.getContext("2d");
  return ctx.getImageData(0, 0, el.width, el.height).data.some((v, i) => i % 4 === 0 && v < 100);
}
function pointer(el, type, x = 20, id = 1) {
  const event = new window.MouseEvent("pointer" + type, { clientX: x, clientY: 50, bubbles: true });
  el.dispatchEvent(Object.assign(event, { pointerId: id }));
}
function sign(el) {
  pointer(el, "down"); pointer(el, "move", 155); pointer(el, "up", 155);
}
const query = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const security = '[aria-label="Security check"] input[type="checkbox"]';
const paths = ["education-request", "equipment-request", "ride-along", "event-request", "birthday", "birthday-station", "employment", "careers/apply"];
const pageFor = path => path === "careers/apply" ? ApplicationForm : require("../app/forms/" + path + "/page.tsx").default;
const PublicFormGuide = require("../components/forms/PublicFormGuide.tsx").default;

// Dispatch the actual click while suppressing navigation and all external applications.
function inspectLink(link, target) {
  assert.ok(link, "Link should be present");
  assert.ok(link.textContent.trim());
  assert.ok(link.href.startsWith(target), "Link should point to its documented destination");
  let clicked = false;
  link.addEventListener("click", event => { event.preventDefault(); clicked = true; }, { once: true, capture: true });
  act(() => link.click());
  assert.ok(clicked);
}

async function mount(t, Page, { rejectCheck = false, deferFirstPost = false } = {}) {
  width = 360;
  const posts = [];
  const root = createRoot(query("#app"));
  t.after(() => act(() => root.unmount()));
  t.mock.method(globalThis, "fetch", async (url, init = {}) => {
    if (url.startsWith("/api/form-security?")) {
      if (rejectCheck) {
        rejectCheck = false;
        return Response.json({}, { status: 503 });
      }
      return Response.json({ securityCheckToken: "test-confirmation" });
    }
    assert.ok(url === "/api/contact" || url === "/api/apply");
    if (init.method !== "POST") return Response.json({ csrfToken: "test-session" });
    posts.push(init.body);
    if (posts.length === 1) {
      if (deferFirstPost) await deferFirstPost;
      return Response.json({ error: "Synthetic storage outage" }, { status: 500 });
    }
    return Response.json(url === "/api/contact" ? { ok: true } : { success: true });
  });
  await act(async () => root.render(createElement("div", { id: "main-content" },
    createElement(PublicFormGuide, { index: Page === ApplicationForm }), createElement(Page))));

  return posts;
}

test("tap and canceled stroke stay unsigned, rotation keeps ink, Clear removes it", async t => {
  await mount(t, ApplicationForm);
  const canvas = query("canvas");
  const clear = [...document.querySelectorAll("button")].find(b => b.textContent === "Clear");
  const signed = () => document.body.textContent.includes("Signature captured.");
  act(() => { pointer(canvas, "down"); pointer(canvas, "move"); pointer(canvas, "up"); });
  assert.equal(signed(), false);
  act(() => { pointer(canvas, "down"); pointer(canvas, "move", 80); pointer(canvas, "cancel", 80); });
  assert.equal(signed(), false);
  assert.equal(hasInk(canvas), false);
  act(() => sign(canvas));
  assert.equal(signed(), true);
  assert.ok(hasInk(canvas));
  for (const next of [600, 300, 360]) {
    width = next;
    act(() => window.dispatchEvent(new window.Event("resize")));
    assert.equal(canvas.width, next);
    assert.ok(hasInk(canvas));
  }
  act(() => clear.click());
  assert.equal(signed(), false);
  assert.equal(hasInk(canvas), false);
  assert.equal(clear.disabled, true);
});

test("keyboard navigation does not sign until the user draws, and Clear removes the ink", async t => {
  const posts = await mount(t, ApplicationForm);
  const canvas = query("canvas");
  const clear = all("button").find(button => button.textContent === "Clear");
  const press = (key, shiftKey = false) => act(() => {
    canvas.dispatchEvent(new window.KeyboardEvent("keydown", { key, shiftKey, bubbles: true }));
  });
  assert.equal(canvas.tabIndex, 0);
  assert.match(document.getElementById(canvas.getAttribute("aria-describedby")).textContent, /Shift/);
  act(() => canvas.focus());
  assert.equal(document.activeElement, canvas);
  for (const key of ["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"]) press(key);
  assert.equal(hasInk(canvas), false);
  assert.equal(clear.disabled, true);
  press("ArrowRight", true);
  press("ArrowUp", true);
  assert.equal(hasInk(canvas), true);
  assert.equal(clear.disabled, false);
  assert.match(query(".bg-white [role=status]").textContent, /Signature captured/);
  act(() => clear.click());
  assert.equal(hasInk(canvas), false);
  assert.equal(clear.disabled, true);
  assert.equal(posts.length, 0);
});

function fill(form) {
  for (const field of form.querySelectorAll("input[required], input[type=radio], input[name=employment_type]")) {
    if (field.type === "checkbox" || field.type === "radio") field.click();
    else field.value = ({ email: "test@example.invalid", tel: "5550100", date: field.name === "dob" ? "2000-01-01" : "2028-02-04" })[field.type] ?? "Synthetic";
  }
}
function repeatSubmit(form) {
  form.querySelector('button[type="submit"]').click();
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
}

for (const path of paths) {
  test(path + " checks fields, recovers 503 security failure, suppresses double sends, recovers 500 and shows receipt", async t => {
    const full = path === "careers/apply";
    const Page = pageFor(path);
    t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-29T13:00Z") });
    const { promise, resolve } = Promise.withResolvers();
    const posts = await mount(t, Page, { rejectCheck: true, deferFirstPost: promise });
    assert.ok(query(security).disabled);
    const retry = query('[aria-label="Security check"] button');
    assert.ok(retry && retry.textContent === "Try again");
    await act(async () => retry.click());
    assert.equal(query(security).disabled, false);
    assert.equal(query('[aria-label="Security check"] button'), null);
    inspectLink(query("a"), full ? "http://localhost/careers" : "http://localhost/forms");
    const form = query("form");
    const submit = form.querySelector('button[type="submit"]');
    act(() => submit.click());
    assert.match(query('[role="alert"]').textContent, /Please complete/);
    assert.equal(posts.length, 0);
    assert.ok(document.activeElement.required && !document.activeElement.validity.valid);
    act(() => fill(form));
    act(() => submit.click());
    assert.match(query('[role="alert"]').textContent, /not a robot/);
    assert.equal(document.activeElement, query(security));
    assert.equal(posts.length, 0);
    act(() => query(security).click());
    if (full) {
      act(() => submit.click());
      assert.match(query('[role="alert"]').textContent, /Please sign/);
      assert.equal(document.activeElement, query("canvas"));
      assert.equal(posts.length, 0);
      act(() => sign(query("canvas")));
    }
    await act(async () => repeatSubmit(form));
    assert.equal(posts.length, 1);
    assert.equal(form.getAttribute("aria-busy"), "true");
    assert.equal(submit.disabled, true);
    assert.match(submit.textContent, /Submitting/);
    if (full) assert.equal(query("canvas").tabIndex, -1);
    await act(async () => repeatSubmit(form));
    assert.equal(posts.length, 1);
    await act(async () => resolve());
    assert.equal(form.getAttribute("aria-busy"), "false");
    assert.equal(query(security).checked, false);
    assert.match(query('[role="alert"]').textContent, /Synthetic storage outage/);
    const download = query("a[download]");
    inspectLink(download, "blob:");
    assert.match(download.download, /-backup\.html$/);
    const open = query('form a[target="_blank"]');
    inspectLink(open, "blob:");
    assert.ok(open.href === download.href && open.rel === "noreferrer");
    inspectLink(query('form a[href^="mailto:"]'), "mailto:");
    const localCopy = download.href;
    const backup = await resolveObjectURL(download.href).text();
    assert.ok(backup.includes("7:00:00 AM CST"), "Backup creation time should use the Chicago zone");
    assert.ok(backup.includes("test@example.invalid"), "Synthetic answers must remain recoverable");
    assert.ok(!/test-confirmation|test-session|data:image|<th>Website<\/th>/i.test(backup),
      "No security token, hidden honeypot or signature may enter the backup");
    assert.equal(query('[name=email]').value, "test@example.invalid");
    assert.equal(submit.disabled, false);
    if (full) {
      const fields = Object.fromEntries(posts[0]);
      assert.match(fields.applicant_signed_at, /7:00:00 AM CST/);
      delete fields.website;
      delete fields.securityCheckToken;
      assert.equal(parseEmploymentApplication(fields).ok, true);
    } else {
      const fields = JSON.parse(posts[0]);
      delete fields.website;
      delete fields.securityCheckToken;
      assert.equal(parsePublicFormSubmission(fields).ok, true);
    }
    t.mock.timers.setTime(Date.parse("2027-07-09T13:00Z"));
    act(() => query(security).click());
    await act(async () => repeatSubmit(form));
    assert.equal(posts.length, 2);
    if (full) assert.match(posts[1].get("applicant_signed_at"), /8:00:00 AM CDT/);
    assert.match(document.body.textContent, full ? /Application Received/ : /Submitted Successfully/);
    assert.equal(document.activeElement, query("[data-form-receipt]"));
    assert.equal(resolveObjectURL(localCopy), undefined, "Recovery blob URL must be released after retry");
    assert.equal(query("form"), null);
    inspectLink(query("[data-form-receipt] a"), full ? "http://localhost/careers" : "http://localhost/forms");
  });
}

test("every section in the application jump menu receives focus, then the menu resets", async t => {
  const posts = await mount(t, ApplicationForm);
  const menu = query(".application-guide select");
  assert.ok(menu.labels.length === 1);
  const headings = all("form h2");
  assert.ok(headings.length > 1);
  assert.equal(menu.options.length, headings.length + 1);
  for (const [index, heading] of headings.entries()) {
    const scroll = t.mock.fn();
    heading.scrollIntoView = scroll;
    menu.selectedIndex = index + 1;
    act(() => menu.dispatchEvent(new window.Event("change", { bubbles: true })));
    assert.equal(document.activeElement, heading);
    assert.equal(scroll.mock.callCount(), 1);
    assert.equal(menu.selectedIndex, 0);
  }
  assert.equal(posts.length, 0);
  t.diagnostic(headings.length + " section links");
});

for (const path of paths) {
  test(path + " gives each field a name and every option responds to label clicks", async t => {
    const posts = await mount(t, pageFor(path));
    const fields = all("form input, form select, form textarea").filter(field =>
      field.type !== "hidden" && field.name !== "website" && field.type !== "file");
    const options = fields.filter(field => field.type === "checkbox" || field.type === "radio");
    for (const option of options) {
      const label = option.labels[0];
      assert.ok(label && label.textContent.trim());
      if (option.type === "radio") {
        const group = option.closest('[role="radiogroup"]');
        assert.ok(group && document.getElementById(group.getAttribute("aria-labelledby"))?.textContent.trim());
      }
      act(() => label.click());
      assert.ok(option.checked);
      if (option.type === "checkbox") {
        act(() => label.click());
        assert.equal(option.checked, false);
      }
    }
    const unnamed = fields.filter(field => !field.labels.length && !field.getAttribute("aria-label")
      && !field.getAttribute("aria-labelledby")).map(field => field.name);
    assert.deepEqual(unnamed, []);
    t.diagnostic(fields.length + " named fields, " + options.length + " answer controls clicked");
    assert.equal(posts.length, 0);
  });
}

test("application education, employer and reference controls add and remove rows", async t => {
  const posts = await mount(t, ApplicationForm);
  const buttons = () => Array.from(document.querySelectorAll("button"));
  const click = label => act(() => buttons().find(b => b.textContent === label).click());
  for (const [label, marker, control] of [
    ["+ Add another", "College #2", "college_1_name"],
    ["+ Add another employer", "Employer #4", "emp_3_agency"],
    ["+ Add another reference", "Reference #4", "ref_3_name"],
  ]) {
    const selector = '[name="' + control + '"]';
    assert.equal(query(selector), null);
    click(label);
    assert.ok(query(selector));
    const remove = buttons().find(b => b.textContent === "Remove" && b.parentNode.textContent.includes(marker));
    act(() => remove.click());
    assert.equal(query(selector), null);
  }
  click("+ Add custom certification");
  assert.ok(query('input[placeholder="Cert name"]'));
  act(() => query('[aria-label="Remove custom certification 1"]').click());
  assert.equal(query('input[placeholder="Cert name"]'), null);
  assert.ok(query('[name=cert_0_number]'));
  for (const name of ["position", "authorized_us", "felony", "excluded_medicare", "license_suspended", "valid_dl"]) {
    assert.equal(query('[name="' + name + '"]').required, true);
  }
  assert.equal(query('[name=cdl]').required, false);
  assert.equal(posts.length, 0);
});

test("a previously signed PNG displays without submitting or changing the value", async t => {
  const SignaturePad = require("../components/lounge/SignaturePad.tsx").default;
  const previous = createCanvas(180, 70);
  const ctx = previous.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 180, 70);
  ctx.fillStyle = "#111";
  ctx.fillRect(20, 20, 90, 3);
  const value = previous.toDataURL("image/png");
  const onChange = t.mock.fn();
  const root = createRoot(query("#app"));
  t.after(() => act(() => root.unmount()));
  await act(async () => root.render(createElement(SignaturePad, { value, disabled: true, onChange })));
  const canvas = query("canvas");
  for (let i = 0; i < 25 && !hasInk(canvas); i++) await new Promise(resolve => setTimeout(resolve, 10));
  assert.ok(hasInk(canvas));
  act(() => sign(canvas));
  assert.equal(onChange.mock.callCount(), 0);
  await act(async () => root.render(createElement(SignaturePad, { value: null, onChange })));
  assert.equal(hasInk(canvas), false);
});

test("optional survey requires a receipt, prevents double sends and releases a timed-out request", async t => {
  require.extensions[".css"] = module => { module.exports = {}; };
  const { CommunityAreaSurvey } = require("../app/privacy/PrivacyControls.tsx");
  const root = createRoot(query("#app"));
  t.after(() => act(() => root.unmount()));
  const requests = [];
  let release;
  const timeout = t.mock.method(AbortSignal, "timeout", () => {
    const abort = new AbortController();
    release = () => abort.abort();
    return abort.signal;
  });
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "/api/analytics/community-area");
    requests.push(JSON.parse(init.body));
    if (requests.length === 1) return Response.json({});
    if (requests.length === 2) return new Promise((_, reject) => {
      init.signal.addEventListener("abort", () => reject(new Error("Synthetic timeout")));
    });
    if (requests.length === 3) return Response.json({ error: "Survey disabled" }, { status: 404 });
    return Response.json({ accepted: true }, { status: 201 });
  });
  await act(async () => root.render(createElement(CommunityAreaSurvey)));
  const form = query("form");
  const area = query("select");
  const send = query("button");
  assert.equal(send.disabled, true);
  act(() => {
    area.value = "prefer_not_to_say";
    area.dispatchEvent(new window.Event("change", { bubbles: true }));
  });
  await act(async () => repeatSubmit(form));
  assert.deepEqual(requests, [{ area: "prefer_not_to_say" }]);
  assert.match(query('[role=status]').textContent, /could not confirm/i);
  act(() => send.click());
  assert.equal(timeout.mock.calls[1].arguments[0], 15_000);
  assert.ok(area.disabled && send.disabled);
  await act(async () => release());
  assert.equal(requests.length, 2);
  assert.equal(area.value, "prefer_not_to_say");
  assert.ok(!send.disabled && !area.disabled);
  await act(async () => send.click());
  assert.match(query('[role=status]').textContent, /Survey disabled/);
  await act(async () => send.click());
  assert.equal(requests.length, 4);
  assert.match(query('[role=status]').textContent, /was recorded/);
  assert.equal(area.value, "");
  assert.ok(send.disabled);
});

test("testimonial form anonymous toggle, length feedback, failed submission and retry", async t => {
  // Replace the entire server boundary before loading the client, including DB and notification imports.
  const key = require.resolve("../app/testimonials/actions.ts");
  const fields = [];
  const task = Promise.withResolvers();
  require.cache[key] = { loaded: true, exports: { submitTestimonial: async (_state, data) => {
    fields.push(data);
    if (fields.length === 1) {
      await task.promise;
      return { error: "Synthetic failure" };
    }
    return { success: true };
  } } };
  t.after(() => { delete require.cache[key]; });
  const Testimonial = require("../app/testimonials/SubmitForm.tsx").default;
  const posts = await mount(t, Testimonial);
  const name = () => query("[name=name]");
  const anonymous = query("[name=anonymous]");
  assert.ok(name());
  act(() => anonymous.labels[0].click());
  assert.equal(name(), null);
  act(() => anonymous.labels[0].click());
  assert.ok(name());
  act(() => anonymous.labels[0].click());

  const message = query("[name=message]");
  const sample = "Synthetic form input for offline testing.";
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(message, sample);
    message.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  assert.ok(document.body.textContent.includes(sample.length + " / 1000"));
  act(() => query(security).click());
  const submit = query("button[type=submit]");
  await act(async () => repeatSubmit(query("form")));
  assert.equal(fields.length, 1);
  assert.equal(fields[0].has("name"), false);
  assert.equal(fields[0].get("anonymous"), "on");
  assert.equal(fields[0].get("message"), sample);
  assert.equal(submit.disabled, true);
  await act(async () => submit.click());
  await act(async () => task.resolve());
  assert.equal(fields.length, 1);
  assert.ok(!submit.disabled);
  assert.match(document.body.textContent, /Synthetic failure/);
  assert.equal(message.value, sample, "Keep the unsent answers after an action error");
  assert.equal(query(security).checked, false);
  act(() => query(security).click());
  await act(async () => submit.click());
  assert.equal(fields.length, 2);
  assert.match(document.body.textContent, /submitted for review/);
  assert.equal(posts.length, 0);
});
