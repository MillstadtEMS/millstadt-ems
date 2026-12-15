// Use this entry point on the server for every public game, on both read and write.
import { createHash } from "node:crypto";
import type { BoardGame } from "../rules";
import { approvedFingerprint, forbiddenPart, plain } from "./policy";
import blocked from "./blocked.json";
import approved from "./approved.json";

const deny = new Set(blocked);
const allow = new Set(approved);
const traits = ["SLEEPY", "SUNNY", "BRISK", "MERRY", "COZY", "HAPPY", "NIMBLE", "JOLLY"];
const animals = ["BADGER", "PANDA", "OTTER", "PENGUIN", "BUNNY", "GECKO", "KOALA", "TURTLE"];
const aliases = traits.flatMap(a => animals.flatMap(b =>
  Array.from({length: 9}, (_, digit) => a + " " + b + " " + (digit + 1))));
const validAliases = new Set(aliases);

export function aliasFor(id: string): string {
  return aliases[createHash("sha256").update(id).digest().readUInt32BE(0) % aliases.length];
}

export function isAlias(value: unknown): boolean {
  return typeof value === "string" && value.length <= 24 && /^[a-z]+ [a-z]+ [1-9]$/i.test(value)
    && validAliases.has(value.toUpperCase());
}

function normalizeTyped(value: string) {
  return value.normalize("NFC").replace(/’/g, "'");
}

function typedShape(text: string) {
  const letters = [...text.replace(/[-']/, "")].length;
  // No whitespace, format controls, modifier glyphs, repeated separators or compatibility letters.
  return letters >= 2 && letters <= 12 && text === text.normalize("NFKC")
    && !/\p{Default_Ignorable_Code_Point}/u.test(text)
    && /^[\p{Lu}\p{Ll}\p{Lt}\p{Lo}]+(?:['-][\p{Lu}\p{Ll}\p{Lt}\p{Lo}]+)?$/u.test(text);
}

export function validShape(value: unknown, game?: BoardGame): boolean {
  if (typeof value !== "string" || value.length > 48) return false;
  const typed = normalizeTyped(value);
  if (isAlias(value)) return true;
  if (game === "epi-route" && /['-]/.test(typed)) return false;
  return typedShape(typed) && typedShape(typed.toUpperCase());
}

type NameCheck = { kind: "alias" | "approved" | "pending" | "drop"; key: string; display: string };

export function checkName(value: unknown, game?: BoardGame): NameCheck {
  const drop: NameCheck = {kind: "drop", key: "", display: ""};
  if (typeof value !== "string" || !validShape(value, game)) return drop;
  const display = normalizeTyped(value).toUpperCase();
  if (isAlias(display)) return {kind: "alias", key: display.toLowerCase(), display};
  const key = plain(display);
  if (forbiddenPart(key, deny)) return drop;
  // Match accent variants, never a newly inserted separator. Foreign scripts and
  // special characters without a canonical Latin decomposition require review.
  const spelling = display.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return {kind: allow.has(approvedFingerprint(spelling)) ? "approved" : "pending", key, display};
}
