// Isolated public navigation interaction test. Run from the repository root:
//   dir=$(mktemp -d)
//   npm install --ignore-scripts --no-save --prefix "$dir" jsdom@31.3.0 @testing-library/user-event@14.6.15
//   NODE_PATH="$dir/node_modules" node scripts/test-public-nav-controls.cjs [optional-results.json]
// Activates actual React menu controls with in-memory feeds and Next links.
// Simulated widths select the appropriate opener. Use a browser to verify CSS and layout.
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const dom = new JSDOM('<!doctype html><html data-mems-season="normal"><body><div id="root"></div><button id="outside">Outside</button></body></html>', {
  url: "https://fixture.invalid/", pretendToBeVisual: true,
});
const w = dom.window;
for (const key of ["window", "document", "Element", "Node", "HTMLElement", "Event", "KeyboardEvent", "MutationObserver",
  "navigator", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "localStorage", "sessionStorage"]) {
  Object.defineProperty(globalThis, key, { configurable: true, value: w[key] });
}
global.IS_REACT_ACT_ENVIRONMENT = true;
global.ResizeObserver = class { observe() {} disconnect() {} };
w.matchMedia = media => ({ media, matches: false, addEventListener() {}, removeEventListener() {} });
w.HTMLElement.prototype.getClientRects = function () { return this.isConnected && !this.closest("[hidden]") ? [{}] : []; };
const React = require("react");
const { act, createElement: h } = React;
const { createRoot } = require("react-dom/client");
const user = require("@testing-library/user-event").default.setup({ document: w.document, delay: null });
const results = [], navigated = [], unexpected = [];
let communityFeed = () => Response.json({ alerts: [] });
let route = "/", minutes = true, weather = "active", root = null;
global.fetch = w.fetch = async (url, options = {}) => {
  if (!options.method || options.method === "GET") {
    if (url === "/api/public/board-minutes/has-published") {
      return Response.json({ hasMinutes: minutes }, { status: minutes === null ? 503 : 200 });
    }
    if (url === "/api/public/community-alerts") return communityFeed();
    if (url === "https://api.weather.gov/alerts/active?zone=ILC163") {
      if (weather === "bad") return Response.json({ features: null });
      const features = weather === "clear" ? [] : [
        { properties: { event: "Test watch", severity: "Moderate", headline: "Synthetic watch" } },
        { properties: { event: "Test warning", severity: "Severe", headline: "Synthetic warning", description: "* WHAT...Test" } },
      ];
      return Response.json({ features });
    }
  }
  unexpected.push(String(url));
  return Response.json({}, { status: 403 });
};

const TestLink = React.forwardRef(function TestLink({ href, prefetch, onClick, children, ...props }, ref) {
  return h("a", { ...props, ref, href, "data-prefetch": prefetch, onClick(event) {
    onClick?.(event);
    if (!event.defaultPrevented) navigated.push(href);
    event.preventDefault();
  } }, children);
});
const modules = require("node:module");
const loadModule = modules._load;
modules._load = function (id, ...args) {
  if (id === "next/link") return TestLink;
  if (id === "next/navigation") return { usePathname: () => route };
  if (id === "next/image") return ({ src, alt }) => h("img", { src, alt });
  if (id.endsWith(".css")) return {};
  return loadModule.call(this, id, ...args);
};
const Nav = require("tsx/cjs/api").require(path.join(__dirname, "../components/Nav.tsx"), __filename).default;
const Footer = require("tsx/cjs/api").require(path.join(__dirname, "../components/Footer.tsx"), __filename).default;
modules._load = loadModule;

const publicShell = props => h(React.Fragment, null, h(Nav, props), h(Footer, props));
const one = (selector, base = document) => base.querySelector(selector);
const all = (selector, base = document) => Array.from(base.querySelectorAll(selector));
const panel = () => one("#site-navigation-panel");
const groups = () => all("[data-menu-group]");
const searchBox = () => one(".mems-menu-search input");
const opener = () => one(w.innerWidth < 768 ? "[data-menu-opener=tabbar]" : ".ambo-menu-btn");
const click = el => act(async () => el.click());
const key = (el, keys) => act(async () => { el.focus(); await user.keyboard(keys); });
const frame = () => act(async () => new Promise(resolve => w.requestAnimationFrame(() => resolve())));
const known = {
  "about-us": ["/about", "/leadership", "/fleet", "/medical-control", "/community-education",
    "/ecg-challenge", "/testimonials", "/careers", "/gallery"],
  "what-s-happening": ["/events", "/games", "/epi-route", "/kids-club", "/kids-club/games", "/senior-center",
    "/commercial-club", "/bulletin", "/news", "/board-minutes"],
  "help-resources": ["/weather", "/traffic", "/health-alerts", "/donate", "/billing", "/financials-information-hub",
    "/forms", "/links", "/movies", "/contact"],
};
function verify(ok, task, target = "") {
  const row = { role: "guest", screen: w.innerWidth, route, task, target, pass: Boolean(ok) };
  results.push(row);
  if (!ok) throw new Error(JSON.stringify(row));
}
async function mount(width, pathname, published = true, feed = "active", shellProps) {
  if (root) await act(async () => root.unmount());
  w.innerWidth = width;
  route = pathname;
  minutes = published;
  weather = feed;
  root = createRoot(one("#root"));
  await act(async () => root.render(publicShell(shellProps)));
  await frame();
}
const open = async () => {
  if (panel().hidden) await click(opener());
  if (panel().hidden || opener().getAttribute("aria-expanded") !== "true") throw new Error("Menu did not open");
};
async function activate(link, expected, kind, closes = true, keyboard = false) {
  const label = link?.getAttribute("aria-label") || link?.textContent.trim() || one("img", link)?.alt;
  if (!label || link.getAttribute("href") !== expected) throw new Error("Missing or incorrect link: " + expected);
  const before = navigated.length;
  if (keyboard) await key(link, "{Enter}");
  else await click(link);
  verify(navigated.length === before + 1 && navigated.at(-1) === expected &&
    (!closes || (panel().hidden && opener().getAttribute("aria-expanded") === "false")), kind + " / " + label, expected);
}
async function search(text) {
  const input = searchBox();
  await act(async () => {
    Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set.call(input, text);
    input.dispatchEvent(new w.Event("input", { bubbles: true }));
  });
}
async function group(slug) {
  const button = one('[data-menu-group="' + slug + '"]');
  if (button.getAttribute("aria-expanded") !== "true") await click(button);
  return document.getElementById(button.getAttribute("aria-controls"));
}
async function testLinks() {
  verify(!one('a[href="/statistics"]'), "No public link to staff call statistics");
  const direct = w.innerWidth >= 768
    ? [[".mems-nav-bar", ["/", "/games"]]]
    : [["[data-menu-tabs]", ["/", "/weather", "/whats-happening", "/games"]]];
  for (const [selector, destinations] of direct) {
    const links = all(selector + " a");
    verify(links.length === destinations.length, "Expected direct navigation links");
    for (const [i, target] of destinations.entries()) await activate(links[i], target, "Direct link", false);
  }
  for (const container of [".mems-nav-bar", "[data-menu-tabs]"]) {
    const games = one(container + ' a[href="/games"]');
    verify(games?.textContent.trim() === "Games" && one('img[src="/images/millstadt-ems/games-controller.webp"][alt=""]', games),
      "Games uses the supplied controller and a visible link label");
  }
  const login = one('footer a[href="/lounge"]');
  const explore = one('footer button[aria-controls="footer-details"]');
  const details = one("#footer-details");
  verify(all('a[href^="/lounge"]').length === 1 && login?.textContent.trim() === "Employee Lounge Login" &&
    !one('header [data-mems-brand="lounge"]'), "Employee Lounge Login is unique to the footer");
  verify(login.dataset.prefetch === "false", "Employee Lounge waits for activation before requesting the session");
  verify(details.hidden && !login.closest("[hidden]"), "Lounge login visible with Explore collapsed");
  await activate(login, "/lounge", "Footer login by keyboard", false, true);
  await click(explore);
  verify(!details.hidden && !login.closest("[hidden]"), "Lounge login visible with Explore expanded");
  await activate(login, "/lounge", "Footer login by click", false);
  await click(explore);
  verify(details.hidden && !login.closest("[hidden]"), "Closing Explore keeps the login visible");
  for (const target of ["/", "/billing", "/forms", "/contact"]) {
    await open();
    await activate(one('a[href="' + target + '"]', panel()), target, "Shortcut");
  }
  await open();
  verify(groups().map(el => el.dataset.menuGroup).join() === Object.keys(known).join(), "Three menu sections");
  for (const [slug, targets] of Object.entries(known)) {
    const region = await group(slug);
    verify(!region.hidden && all("a", region).map(a => a.getAttribute("href")).join() === targets.join(),
      "All expected links in " + slug);
    for (const target of targets) {
      await open();
      const directory = await group(slug);
      const link = one('a[href="' + target + '"]', directory);
      const label = link.textContent.trim();
      await activate(link, target, "Directory " + slug);
      // Opening a single destination closes the panel. Search from a fresh panel each time.
      await open();
      await search(label);
      const hit = one('.mems-menu-results a[href="' + target + '"]');
      verify(hit?.textContent.trim() === label && /page(s)? found/.test(one(".mems-menu-results [role=status]").textContent),
        "Search result / " + label, target);
      await activate(hit, target, "Search", true, true);
    }
    await open();
  }
  await click(opener());
  verify(panel().hidden, "Toggle menu closed");
}
async function testKeyboard() {
  const trigger = opener();
  await key(trigger, "{Enter}");
  verify(document.activeElement === one("[data-menu-part=home]"), "Opening the menu focuses Home");
  const [first, second, last] = groups();
  for (const [from, action, to] of [[first, "ArrowDown", second], [second, "End", last],
    [last, "ArrowDown", first], [first, "ArrowUp", last], [last, "Home", first]]) {
    await key(from, "{" + action + "}");
    verify(document.activeElement === to, "Keyboard " + from.dataset.menuGroup + " / " + action, to.dataset.menuGroup);
  }
  await key(first, " ");
  verify(first.getAttribute("aria-expanded") === "true", "Space expands a category");
  await key(second, "{Enter}");
  verify(second.getAttribute("aria-expanded") === "true" && first.getAttribute("aria-expanded") === "false" &&
    all("[data-menu-region]:not([hidden])").length === 1, "Enter opens just one category");
  const current = all('[data-menu-region] a[aria-current="page"]');
  verify(current.length === 1 && current[0].getAttribute("href") === "/kids-club/games", "Most specific active route wins");
  await key(second, "{Enter}");
  verify(all("[data-menu-region]:not([hidden])").length === 0, "Enter collapses category");
  await key(second, "{Escape}");
  verify(panel().hidden && document.activeElement === trigger, "Escape returns focus to opener");
  await open();
  await click(one('[aria-label="Close menu"]', panel()));
  verify(panel().hidden && document.activeElement === trigger, "Close button returns focus");
  await open();
  await click(one("[data-menu-shade]"));
  verify(panel().hidden && document.activeElement === trigger, "Closing on shade returns focus");
  await open();
  await act(async () => one("#outside").focus());
  verify(panel().hidden && document.activeElement === one("#outside"), "Focus can leave header");
  await open();
  await act(async () => one("#outside").dispatchEvent(new w.Event("pointerdown", { bubbles: true })));
  verify(panel().hidden, "Outside press closes menu");
  await open();
  await search("not-a-real-destination");
  verify(!!one(".mems-menu-results [role=status]")?.textContent.includes("No pages found") &&
    !one(".mems-menu-results a"), "Empty results feedback");
  await search("");
  verify(groups().length === 3 && !one(".mems-menu-results"), "Clearing search restores directory");
  for (const [alias, expected] of [["PAY BILL", "/billing"], ["ride-along", "/forms"], ["hiring", "/careers"],
    ["medication shortage", "/health-alerts"], ["phone", "/contact"], ["warnings", "/weather"],
    ["cpr", "/community-education"], ["budget", "/financials-information-hub"]]) {
    await open();
    await search(alias);
    await key(searchBox(), "{ArrowDown}");
    const focus = document.activeElement;
    verify(focus.matches(".mems-menu-results a") && focus.getAttribute("href") === expected, "Search alias " + alias, expected);
    await activate(focus, expected, "Alias by keyboard", true, true);
  }
  await open();
  route = "/about";
  await act(async () => root.render(publicShell({ showTransparency: true })));
  await frame();
  verify(panel().hidden, "Route change closes panel");
}
async function testWeather() {
  const trigger = one('[aria-haspopup="dialog"]');
  await click(trigger);
  const dialog = one('[role="dialog"]');
  const alerts = all("strong", dialog);
  verify(alerts.length === 2 && alerts[0].textContent === "TEST WARNING" &&
    alerts[1].textContent === "TEST WATCH", "Synthetic weather alerts open in severity order");
  await key(trigger, "{ArrowDown}");
  verify(document.activeElement === dialog, "Weather details keyboard focus");
  await key(dialog, "{Escape}");
  verify(!one('[role="dialog"]') && document.activeElement === trigger, "Escape restores alert button focus");
  await click(trigger);
  await click(one('[role="dialog"] button[aria-label=Close]'));
  verify(!one('[role="dialog"]') && document.activeElement === trigger, "Weather close button");
}
async function testUnavailable(published, feed) {
  await mount(390, "/", published, feed);
  await open();
  const listing = await group("what-s-happening");
  verify(!one('a[href="/board-minutes"]', listing), "Minutes hidden when " + (published === null ? "unavailable" : "unpublished"));
  await search("board minutes");
  verify(!one(".mems-menu-results a") && one(".mems-menu-results [role=status]").textContent.includes("No pages found"),
    "Search respects minutes availability " + feed);
  const text = one(".mems-nav-weather").textContent;
  verify(feed === "clear" ? text.includes("NO ACTIVE WEATHER ALERTS") : text.includes("Weather alerts unavailable"),
    "Weather distinguishes " + feed + " feed");
}

async function testTransparency(width) {
  await mount(width, "/", true, "clear", {});
  const destination = 'a[href="/financials-information-hub"]';
  await click(one('footer button[aria-controls="footer-details"]'));
  const footer = one("#footer-details");
  verify(!footer.hidden, "Footer is expanded for transparency checks");
  await open();
  for (const [name, props] of [["default", {}], ["enabled", {showTransparency:true}], ["disabled", {showTransparency:false}]]) {
    await act(async () => root.render(publicShell(props)));
    const expected = props.showTransparency ? 1 : 0;
    const directory = await group("help-resources");
    verify(all(destination, footer).length === expected && !!one('a[href="/billing"]', footer),
      "Footer respects transparency setting / " + name);
    verify(!directory.hidden && all(destination, directory).length === expected && !!one('a[href="/billing"]', directory),
      "Help and resources respects transparency setting / " + name);
    for (const query of ["budget", "financial transparency"]) {
      await search(query);
      verify(all(".mems-menu-results " + destination).length === expected,
        "Menu search respects transparency setting / " + name, query);
    }
    await search("");
  }
}

async function testCommunityHeader() {
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  communityFeed = () => pending;
  await mount(1440, "/");
  const shortcuts = () => one('.mems-nav-bar :is(a[href="/about"], a[href="/forms"], a[href="/contact"])');
  const logos = () => all(".community-team-alert-button");
  verify(!shortcuts() && !logos().length, "Pending feed reserves the header without flashing links");
  const alerts = ["belleville-west", "blues"].map(brand => ({
    id: "fixture-" + brand, brand, kind: "sports", state: "upcoming", checkedAt: new Date().toISOString(),
    summary: "Test event", sourceUrl: "/", sourceName: "Test fixture",
  }));
  await act(async () => release(Response.json({ alerts })));
  verify(!shortcuts() && logos().map(el => el.title).join() === "Belleville West details,St. Louis Blues details",
    "Delayed alert response shows both logos without shortcut links");
  await click(logos()[0]);
  verify(one('.community-team-alerts [role="dialog"]')?.textContent.includes("Test event"), "Team logo opens the event");
  await act(async () => user.keyboard("{Escape}"));
  verify(!one('.community-team-alerts [role="dialog"]'), "Escape closes team details");
  communityFeed = () => Response.json({}, { status: 503 });
  await mount(1440, "/");
  verify(!shortcuts() && !logos().length, "Failed request does not claim the feed is empty");
  communityFeed = () => Response.json({ alerts: [] });
  await mount(1440, "/");
  verify(!shortcuts() && !logos().length, "Empty feed keeps the header clear of shortcut links");
}

(async () => {
  await testCommunityHeader();
  for (const width of [1440, 768, 390]) {
    await testTransparency(width);
    await mount(width, "/kids-club/games", true, "active", { showTransparency: true });
    await testLinks();
    await testKeyboard();
    await testWeather();
  }
  await testUnavailable(false, "clear");
  await testUnavailable(null, "bad");
  verify(unexpected.length === 0, "No unexpected network requests");
})().catch(error => {
  process.exitCode = 1;
  console.error(error);
}).finally(async () => {
  if (root) await act(async () => root.unmount());
  dom.window.close();
  if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(results, null, 2));
  console.log(results.filter(row => row.pass).length + "/" + results.length + " assertions. " + navigated.length + " intercepted links.");
});
