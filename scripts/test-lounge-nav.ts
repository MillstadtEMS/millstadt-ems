import test from "node:test";
import assert from "node:assert/strict";
import { activeLoungeLink, initialLoungeMenu, toggleLoungeMenu } from "../components/lounge/LoungeShell";

const closed = { section: null, flyout: null };

test("crew groups replace the previous group and support closing the open one", () => {
  const home = initialLoungeMenu(false, "/lounge");
  assert.deepEqual(home, { section: "Home Base", flyout: null });
  const desk = toggleLoungeMenu(home, "My Desk");
  assert.deepEqual(desk, { section: "My Desk", flyout: null });
  const tools = toggleLoungeMenu(desk, "Station Tools");
  assert.deepEqual(tools, { section: "Station Tools", flyout: null });
  assert.deepEqual(toggleLoungeMenu(tools, "Station Tools"), closed);
});

test("submission queues and the form library are mutually exclusive", () => {
  const command = initialLoungeMenu(true, "/admin/forms");
  const queues = toggleLoungeMenu(command, "Command", "/admin/submissions");
  assert.deepEqual(queues, { section: "Command", flyout: "/admin/submissions" });
  const forms = toggleLoungeMenu(queues, "Command", "/admin/forms");
  assert.deepEqual(forms, { section: "Command", flyout: "/admin/forms" });
  assert.deepEqual(toggleLoungeMenu(forms, "Command", "/admin/forms"), command);
});

test("leaving or collapsing a group also clears its flyout", () => {
  const forms = toggleLoungeMenu(closed, "Forms & Paperwork", "/lounge/forms");
  assert.deepEqual(toggleLoungeMenu(forms, "Forms & Paperwork"), closed);
  const desk = toggleLoungeMenu(forms, "My Desk");
  assert.deepEqual(desk, { section: "My Desk", flyout: null });
  assert.deepEqual(toggleLoungeMenu(desk, "Forms & Paperwork"), initialLoungeMenu(false, "/lounge/forms"));
});

test("a route change selects the most specific visible destination and its group", () => {
  const directory = { href: "/admin/hospitals" };
  const suggestions = { href: "/admin/hospitals/suggestions" };
  const links = [directory, suggestions, { href: "/admin/filing-cabinet" }];
  const selected = activeLoungeLink("/admin/hospitals/suggestions/", links);
  assert.equal(selected, suggestions.href);
  assert.equal(activeLoungeLink("/admin/hospitals/suggestions", [...links].reverse()), suggestions.href);
  assert.equal(activeLoungeLink("/admin/hospitals/new", links), directory.href);
  assert.deepEqual(initialLoungeMenu(true, selected), { section: "Operations", flyout: null });
  assert.deepEqual(initialLoungeMenu(true, activeLoungeLink("/admin/filing-cabinet/example", links)),
    { section: "Control Room", flyout: null });
});

test("home, similar prefixes, unlisted routes and external handoffs do not steal the active link", () => {
  const links = [{ href: "/lounge" }, { href: "/lounge/forms" }, { href: "/api/lounge/sso/truckcheck", external: true }];
  assert.equal(activeLoungeLink("/lounge/", links), "/lounge");
  assert.equal(activeLoungeLink("/lounge/forms/example", links), "/lounge/forms");
  for (const path of ["/lounge/forms-extra", "/lounge/unknown", "/api/lounge/sso/truckcheck", "/admin/analytics"]) {
    assert.equal(activeLoungeLink(path, links), undefined);
  }
  assert.deepEqual(initialLoungeMenu(false, "/admin/forms"), closed);
  assert.deepEqual(initialLoungeMenu(true, "/lounge/forms"), closed);
});
