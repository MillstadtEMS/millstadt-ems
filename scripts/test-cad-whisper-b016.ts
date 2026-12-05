// B-016 [AUDIT C8]: fictional transcripts only. Nothing but a listed call type may come out.
import test from "node:test";
import assert from "node:assert/strict";
import { extractNatureFromTranscript, PUBLIC_CALL_TYPES } from "../lib/cad/whisper.ts";

test("only an exact listed call type is returned; names, ages and addresses never are", () => {
  const cases: [string, string | null][] = [
    ["Medic 39 respond to the Fictional residence for Jane Example, chest pain.", "CHEST PAIN"],
    ["1234 Example Road, Millstadt. 67 year old female.", null],
    ["Medic 39 for a 67 year old female, unknown problem.", null],
    ["Respond to 404 Training Drive for John Q Sample.", null],
    ["Structure fire at the Example farm.", "STRUCTURE FIRE"],
    ["Patient fell, possible hip injury.", null],
    ["Fall victim, 80 year old male.", "FALL"],
    ["", null],
  ];
  for (const [text, expected] of cases) assert.equal(extractNatureFromTranscript(text), expected, text);
  for (const text of cases.map(([t]) => t)) {
    const out = extractNatureFromTranscript(text);
    assert.ok(out === null || PUBLIC_CALL_TYPES.includes(out), text);
  }
});
