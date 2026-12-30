// Offline regression matrix. No callers, environment credentials, database,
// network, or browser. One case = one distinct input tuple, even if the tuple
// exercises several permission decisions.
import { deepStrictEqual, equal } from "node:assert/strict";
import type { BoardRole, BoardUser } from "../lib/board/db";
import {
  canEditMinutes, canManageCalendar, canManageFireBoardAccess, canRecordAttendance,
  canSeeQuestion, canSubmitQuestion, canViewBudgetWorkbook, isSecretary, userBoards,
} from "../lib/board/governance";
import { decideBoardWorkbookSourceAccess, decideBoardWorkbookViewAccess } from "../lib/board/document-access";
import { filterWorkbookForAudience, type BoardWorkbookView } from "../lib/board/workbook";
import { employeeCanReadForm, employeeFormChanges, employeeFormView } from "../lib/lounge/forms/employee-access";
import type { FormInstance, FormSignature } from "../lib/lounge/forms/db";
import { FORM_REGISTRY } from "../lib/lounge/forms/registry";

const seen = new Set<string>();
const groups: Record<string, { passed: number; failed: number }> = {};
const failures: string[] = [];
function check(group: string, key: unknown[], actual: unknown, expected: unknown) {
  const id = JSON.stringify([group, ...key]);
  if (seen.has(id)) throw new Error("Duplicate fixture " + id);
  seen.add(id);
  const result = groups[group] ??= { passed: 0, failed: 0 };
  try {
    deepStrictEqual(actual, expected);
    result.passed++;
  } catch {
    result.failed++;
    if (failures.length < 10) failures.push(id + " " + JSON.stringify({ actual, expected }));
  }
}

const yesNo = [true, false];
const employeeTypes = new Set([
  "workplace_injury", "equipment_damage", "leave_request", "time_correction",
  "employee_complaint", "harassment_complaint", "return_to_work", "accommodation_request",
  "shift_trade", "exit_interview",
]);
const staffSections = new Set(["Admin review", "Investigation (admin)", "Clearance (admin)", "Interactive process (admin)"]);
const replyFields = new Set(["employeeComments", "employeeResponse", "employeeResponseText"]);
const signerSets = [[], ["employee"], ["manager"], ["employee", "manager"], ["witness"]] as const;
const updatedAt = "2026-12-29T12:00:00.000Z";

for (const spec of FORM_REGISTRY) for (const section of spec.sections) for (const field of section.fields)
for (const status of ["draft", "finalized", "rescinded"] as const)
for (const owner of yesNo) for (const assigned of yesNo) for (const selfCreated of yesNo)
for (const visible of yesNo) for (const signers of signerSets) for (const stale of yesNo) {
  const form = {
    id: "sample", employeeId: "owner", createdById: selfCreated ? "owner" : "staff",
    formType: spec.id, status, updatedAt, assignmentId: assigned ? "assignment" : null,
    data: { [field.key]: "private" }, share: { visibleToEmployee: visible },
    signatures: signers.map(who => ({ who }) as FormSignature), refusedToSign: [],
  } as unknown as FormInstance;
  const read = employeeCanReadForm(form, owner ? "owner" : "another");
  const view = employeeFormView(form, spec).form;
  const value = field.type === "checkbox" ? false : field.type === "date" ? "2026-12-29"
    : field.type === "select" ? field.options?.[0] : "sample";
  const patch = employeeFormChanges(form, spec, { updatedAt: stale ? "outdated" : updatedAt, data: { [field.key]: value } });
  const expectedRead = owner && (status === "draft" ? assigned || selfCreated || visible : status === "finalized" && visible);
  const staffOnly = staffSections.has(section.title);
  const locked = status !== "draft" || signers.some(s => s === "employee");
  const writable = !staffOnly && !locked && (replyFields.has(field.key) ||
    (employeeTypes.has(spec.id) && signers.length === 0));
  check("employee form fields", [spec.id, field.key, status, owner, assigned, selfCreated, visible, signers, stale],
    [read, Object.hasOwn(view.data, field.key), view.editableKeys.includes(field.key), "error" in patch ? patch.status : 200],
    [expectedRead, !staffOnly, writable, locked || stale ? 409 : writable ? 200 : 403]);
}

const roles: BoardRole[] = ["admin", "ems_president", "ems_board", "submitter", "fire_board", "audit_reviewer"];
const titles = [null, "Secretary", "President", "Vice President", "Treasurer"];
const levels = ["requests", "meetings", "budget", "meetings_budget"] as const;
function person(role: BoardRole): BoardUser {
  return {
    id: "actor", role, username: "fixture", officerTitle: null, firstName: "Test", lastName: "Account",
    email: null, phone: null, isActive: true, mustChangePassword: false,
    simpleViewDefault: false, isDevLogin: false, photoUrl: null, createdAt: updatedAt,
  };
}
for (const role of roles) for (const officerTitle of titles) for (const level of levels)
for (const budget of yesNo) for (const visibility of ["board", "leadership", "confidential"])
for (const own of yesNo) {
  const account = { ...person(role), officerTitle };
  const fire = role === "fire_board";
  const writer = ["ems_president", "ems_board", "admin", "submitter"].includes(role);
  const president = role === "admin" || role === "ems_president" || (writer && officerTitle === "President");
  const secretary = role === "admin" || (writer && officerTitle === "Secretary");
  const leader = writer && (role !== "ems_board" || officerTitle !== null);
  const read = !fire && (own || visibility === "board" || (visibility === "leadership" ? leader : president));
  check("board governance", [role, officerTitle, level, budget, visibility, own], [
    userBoards(account, level).includes("ems"), canViewBudgetWorkbook(account, level, budget ? ["overview"] : []),
    canManageFireBoardAccess(account), canManageCalendar(account), canSubmitQuestion(account, "ems"),
    canEditMinutes(account), isSecretary(account), canRecordAttendance(account, "ems"),
    canSeeQuestion(account, { visibility, userId: own ? "actor" : "another" }),
  ], [
    !fire || level.includes("meetings"), !fire || (level.includes("budget") && budget),
    president, writer, writer, secretary || role === "ems_president", secretary,
    role === "ems_president" || role === "ems_board", read,
  ]);
}

// The two reserved manager aliases are policy constants from the existing
// Board unit tests, applied only to in-memory fixtures without credentials.
for (const role of roles) for (const level of levels) for (const isActive of yesNo)
for (const mustChangePassword of yesNo) for (const isDevLogin of yesNo)
for (const username of ["fixture", "kjames", "JWAGNER", "kjames2", "jwagner-test"]) {
  const account = { ...person(role), username, isActive, mustChangePassword, isDevLogin };
  const view = decideBoardWorkbookViewAccess(account, canViewBudgetWorkbook(account, level));
  const source = decideBoardWorkbookSourceAccess(account);
  const ready = isActive && !mustChangePassword;
  const full = ready && !isDevLogin && role !== "fire_board" && role !== "audit_reviewer" &&
    ["kjames", "JWAGNER"].includes(username);
  check("workbook access", [role, level, isActive, mustChangePassword, isDevLogin, username],
    [view.allowed, view.allowed && view.fullWorkbook, source.allowed],
    [ready && (role !== "fire_board" || level.includes("budget")), full, full]);
}

const names = ["Overview", "Scenarios", "Transfer Division", "Restricted"];
for (const audience of ["ems_board", "fire_board"] as const) for (let mask = 0; mask < 16; mask++)
for (const variant of ["plain", "scenario", "transfer", "both", "unlisted"]) {
  const included = names.filter((_, i) => mask & (1 << i));
  const tabs = variant === "unlisted" ? [...names, "Unlisted"] : names;
  const overrides = { base: Object.fromEntries(tabs.map(tab => [tab, {}])) };
  const book: BoardWorkbookView = {
    updatedAt: null, size: null, downloadUrl: "/protected", sourceName: "sample",
    sheets: tabs.map(name => ({ name, rows: [], columns: [], totalCols: 0, totalRows: 0, truncated: false })),
    scenarioOverrides: variant === "plain" || variant === "transfer" ? undefined : overrides,
    transferOverrides: variant === "plain" || variant === "scenario" ? undefined : overrides,
  };
  const view = filterWorkbookForAudience(book, audience, {
    emsBoard: audience === "ems_board" ? included : tabs, fireBoard: audience === "fire_board" ? included : tabs,
    updatedAt: null, updatedByName: null,
  });
  check("sheet visibility", [audience, mask, variant],
    [view.downloadUrl, view.sheets.map(sheet => sheet.name), Object.keys(view.scenarioOverrides?.base ?? {}), Object.keys(view.transferOverrides?.base ?? {})],
    ["", included, (mask & 2) && book.scenarioOverrides ? included : [], (mask & 4) && book.transferOverrides ? included : []]);
}
const failed = Object.values(groups).reduce((n, result) => n + result.failed, 0);
console.log(JSON.stringify({ unique: seen.size, passed: seen.size - failed, failed, groups, failures }, null, 2));
equal(seen.size, 100000, "Review the coverage baseline after changing the form registry.");
equal(failed, 0);
