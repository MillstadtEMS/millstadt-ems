import test from "node:test";
import assert from "node:assert/strict";
import { closeoutMode, CLOSEOUTS_FROM } from "../lib/cad/ticker-calendar";
import { countyCloseout, nightlyCutoff } from "../lib/cad/county-closeout";
import { readCountyMessage } from "../lib/cad/closeout-sync";

const first = Date.parse("2027-01-02T00:05:00-06:00");
const received = Date.parse("2027-01-01T13:01:00-06:00");
const title = "EVENT CLOSEOUT MEDICAL-FIRST RESPONDER";
const auth = "mx.google.com; dmarc=pass (p=none) header.from=omnigo.com;";
const local = "MILS EMS39</br>35";
const row = (time: string, activity: string, resource = local) =>
  ["01/01/2027 " + time, activity, resource, "PRIVATE INFO"];
const trip = [row("12:05:00", "ENROUTE TO SCENE"), row("12:11:07", "ON SCENE"), row("12:59:55", "CLEAR UNIT")];

function report(log = trip, notes = ["Fall"], area = "Millstadt EMS") {
  const rows = [
    ["Event No:", "2027-54", "Status:", "Closed"], ["Category:", "MEDICAL-FIRST RESPONDER"],
    ["EMS:", area], ["Open:", "01/01/2027 12:00:05"], ["Closed:", "01/01/2027 13:00:00"],
    ["Incident Notes:"], ...notes.map(n => [n]), ["Event Log"], ["Date / Time", "Activity", "Unit"], ...log,
  ];
  return "<table>" + rows.map(r => "<tr><td>" + r.join("</td><td></td><td>") + "</td></tr>").join("") + "</table>";
}
function parse(html = report()) { return countyCloseout(title, html, received); }
function mail(html = report(), subject = title, verified = auth) {
  return readCountyMessage({ id: "fixture", internalDate: String(received), payload: {
    mimeType: "text/html", body: { data: Buffer.from(html).toString("base64url") },
    headers: [{ name:"From", value:"Cencom <cencom@omnigo.com>" }, { name:"Subject", value:subject },
      { name:"Authentication-Results", value:verified }],
  } }, nightlyCutoff(first));
}

test("no 2026 closeout imports, even for December calls ending in January", () => {
  assert.equal(closeoutMode(CLOSEOUTS_FROM - 1), false);
  assert.equal(closeoutMode(CLOSEOUTS_FROM), true);
  assert.equal(nightlyCutoff(first - 1), CLOSEOUTS_FROM);
  assert.equal(nightlyCutoff(first), first - 300000);
  assert.deepEqual(mail(report().replace("01/01/2027 12:00:05", "12/31/2026 23:59:00").replace("2027-54", "2026-54")), { skip:true });
});
test("summer and winter cutoffs are Central calendar midnights", () => {
  assert.equal(nightlyCutoff(Date.parse("2027-07-02T05:05:00Z")), Date.parse("2027-07-02T05:00:00Z"));
  assert.equal(nightlyCutoff(first), Date.parse("2027-01-02T06:00:00Z"));
});
test("ignore alerts, re-sent forwards and unauthenticated mail", () => {
  for (const subject of ["ALERT", "Prealert", "Fwd: " + title, "Dispatch", "Event Report"]) {
    assert.deepEqual(mail(report(), subject), { skip: true });
  }
  assert.deepEqual(mail(report(), title, auth.replace("pass","fail")), { skip: true });
  assert.deepEqual(mail(report(), title, auth.replace("omnigo.com","omnigo.com.invalid")), { skip: true });
});
test("one local incident uses actual movement and the final CAD close", () => {
  const r = mail(report([...trip, row("12:06:01","ON SCENE","M3926"), row("12:08:01","DISPATCH UNIT","M3925")]));
  assert.ok("call" in r);
  assert.deepEqual(r.call.units, ["M3926", "M3935"]);
  assert.equal(r.call.category,"Fall");
  assert.equal(r.call.time,"12:00");
  assert.equal(r.call.closedAt, Date.parse("2027-01-01T19:00:00Z"));
  assert.ok(!JSON.stringify(r).includes("PRIVATE"));
});
test("dispatch and clear alone, a different truck, and immediate reversals are held", () => {
  const rows = [row("12:00:30","DISPATCH UNIT"), row("12:02:01","ON SCENE","MASC EMS1234"), trip[2]];
  for (const log of [rows, [row("12:59:51","ON SCENE"), trip[2]], [row("12:02:01","ON SCENE","X3935")]]) {
    assert.ok("review" in parse(report(log)));
  }
  assert.ok("review" in parse(report([trip[0],trip[2]], [], "Other EMS")));
});
test("clear agency evidence in our district supports mutual aid", () => {
  const log = [row("12:09:01","ON SCENE","Medstar EMS 55")];
  const r = parse(report(log));
  assert.ok("call" in r);
  assert.equal(r.call.agency,"Medstar EMS");
  assert.deepEqual(r.call.units, []);
  assert.ok("review" in parse(report(log, [], "Other EMS")));
});
test("reopened incidents use their final close", () => {
  const start = [row("12:02:00","EVENT REOPENED",""), ...trip];
  const early = (r: string[][]) => report(r).replace("13:00:00","12:01:00");
  assert.ok("review" in parse(early(start)));
  const r = parse(early([...start, row("12:59:58","Event Closed Disposition","")]));
  assert.ok("call" in r);
  assert.equal(r.call.closedAt, Date.parse("2027-01-01T18:59:58Z"));
});
test("only a recognized complaint can become public, never arbitrary notes", () => {
  for (const notes of [["No fall"], ["Seizure", "Fall"], ["PRIVATE INFO"], ["History of stroke"], ["no chest pain"]]) {
    const r = parse(report(trip, notes));
    assert.ok("call" in r);
    assert.equal(r.call.category,"Medical First Responder");
    assert.ok(!JSON.stringify(r).includes("PRIVATE"));
  }
  const specific = parse(report(trip, ["Chief complaint: chest pain"]));
  assert.ok("call" in specific);
  assert.equal(specific.call.category,"Chest Pain");
});
test("no fabricated close times or event numbers", () => {
  for (const bad of ["2027-54","13:00:00","Event Log"]) assert.ok("review" in parse(report().replace(bad,"")));
});
