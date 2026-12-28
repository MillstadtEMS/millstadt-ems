// Run in an isolated folder with tsx and @electric-sql/pglite installed.
// Only the parser and injected query helper are imported. No live mail or database.
import assert from "node:assert/strict";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { isStatusUpdateEmail, isCloseoutEmail, parseCloseoutEmail } from "../lib/cad/parser.ts";
import { applyCloseout } from "../lib/cad/closeout.ts";

test("a cleared final passes through the status filter and retains its match keys", () => {
  const final = "Status: Cleared\nEvent Notes: synthetic\nEvent No.: TEST-001\nDispatch: 1/2/2026 9:12:30\nClosed: 1/2/2026 09:15:00";
  assert.equal(isStatusUpdateEmail("Event Closeout", final), false);
  assert.equal(isCloseoutEmail("Event Closeout", final), true);
  assert.equal(isCloseoutEmail("Forwarded", "EVENT CLOSEOUT\nStatus: Cleared"), true);
  const parsed = parseCloseoutEmail("Event Closeout", final);
  assert.equal(parsed.eventNumber, "TEST-001");
  assert.equal(parsed.dispatchDate, "01/02/2026");
  assert.equal(parsed.dispatchTime, "09:12");
  assert.equal(parseCloseoutEmail("Event Closeout", "Closed: 1/2/2026 09:15:00"), null);
});

test("status notices and prealerts cannot create a new ticker call", () => {
  for (const status of ["On Scene", "En route", "Enroute", "On-Scene", "Cleared", "Available"]) {
    assert.equal(isStatusUpdateEmail("Notice", "Status: " + status), true, status);
  }
  assert.equal(isStatusUpdateEmail("[39 EMS Pre-alert]", "Status: Dispatched"), true);
  assert.equal(isStatusUpdateEmail("[39 EMS CAD]", "Status: Dispatched\nStatus: On Scene"), false);
});

test("closeouts are unique, replay-safe, and never fall through to a different incident", async t => {
  const pg = new PGlite("memory://");
  t.after(() => pg.close());
  await pg.exec(`CREATE TABLE cad_calls (
    id text primary key, event_number text, dispatch_nature text,
    dispatch_date text, dispatch_time text, completed_at timestamptz
  );
  INSERT INTO cad_calls VALUES
    ('a','TEST-001','Example','01/02/2026','09:12',NULL),
    ('b','TEST-002','Example','01/02/2026','09:12',NULL),
    ('c',NULL,'Example','01/02/2026','09:13',NULL),
    ('d','TEST-004','Example','01/02/2026','09:14',NULL),
    ('e','TEST-005','Example','01/02/2026','09:15',NULL),
    ('f','TEST-005','Example','01/02/2026','09:16',NULL),
    ('g','TEST-001','[39 EMS Pre-alert] Example','01/02/2026','09:12',NULL);`);
  const db = async (parts, ...args) => {
    const sql = parts.reduce((text, part, i) => text + (i ? "$" + i : "") + part, "");
    return (await pg.query(sql, args)).rows;
  };
  const close = (event, minute) =>
    applyCloseout(db, "2026-01-02T15:30:00Z", event, "01/02/2026", minute);
  assert.equal(await close("TEST-001", "09:12"), true);
  assert.equal(await close("TEST-001", "09:13"), false); // replay with conflicting time
  assert.equal(await close(null, "09:12"), false); // same minute, one already closed
  assert.equal(await close("TEST-099", "09:14"), false); // conflicting event
  assert.equal(await close("TEST-005", "09:15"), false); // repeated number
  assert.equal(await close(null, undefined), false);
  assert.equal(await close(null, "09:13"), true);
  assert.equal(await close(null, "09:13"), false);
  const closed = await pg.query("SELECT id FROM cad_calls WHERE completed_at IS NOT NULL ORDER BY id");
  assert.deepEqual(closed.rows, [{id:"a"}, {id:"c"}]);
});
