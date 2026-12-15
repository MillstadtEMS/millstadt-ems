import assert from "node:assert/strict";
import test from "node:test";
import { aliasFor, checkName, isAlias, validShape } from "../lib/ems-arcade/names";
import { approvedFingerprint, forbiddenPart } from "../lib/ems-arcade/names/policy";
import approved from "../lib/ems-arcade/names/approved.json";
import reserved from "../lib/ems-arcade/names/reserved.json";
import blocked from "../lib/ems-arcade/names/blocked.json";

test("server lists contain only unique digests and approvals preserve exact spelling", () => {
  for (const list of [approved, reserved, blocked]) {
    assert.equal(new Set(list).size, list.length);
    assert.ok(list.length && list.every(hash => /^[a-zA-Z0-9_-]{43}$/.test(hash)));
  }
  assert.ok(approved.includes(approvedFingerprint("jose")));
  assert.equal(checkName("Jooooose").kind, "pending");
  assert.deepEqual(checkName("JosE\u0301"), {kind: "approved", key: "jose", display: "JOSÉ"});
  for (const name of ["Sparky", "Grandma", "Pops", "Stafford", "Clemson", "Titus", "Mitchell"]) {
    assert.equal(checkName(name).kind, "approved");
  }
});

test("one name, two to twelve letters, one internal separator at most", () => {
  for (const invalid of [null, 1, false, [], {}, "A", "A-", "-Li", "A--B", "Li'", "A-B'C",
    "Li Li", " Ali", "A\nB", "Ai\n", "A2", "L🤍i", "𝗝𝗢𝗘", "a\u200bb", "da\u2066na",
    "a\u3164b", "a".repeat(13), "a".repeat(10000)]) {
    assert.equal(validShape(invalid), false);
    assert.deepEqual(checkName(invalid), {kind: "drop", key: "", display: ""});
  }
  for (const good of ["Li", "D’Amia", "Anne-Marie", "A-b", "JuanCarlos", "Mana-abcdefgh", "大輔"]) {
    assert.ok(validShape(good));
  }
  assert.equal(checkName("D’Amia").key, "d'amia");
  assert.equal(checkName("Váleréa").kind, "pending");
  assert.equal(checkName("D-ana").kind, "pending");
  assert.equal(checkName("D'ana").kind, "pending");
  assert.equal(checkName("DАNA").kind, "pending"); // Cyrillic A
});

test("whole words, both halves and repeated letters are screened with no refused text retained", () => {
  assert.equal(new Set(blocked).size, blocked.length);
  assert.ok(blocked.length > 1000 && blocked.every(s => /^[a-zA-Z0-9_-]{43}$/.test(s)));
  // The offline --verify pass also tests every original blocked word privately.
  const nothing = {kind: "drop", key: "", display: ""};
  for (const word of ["EMS", "Admin", "Officer", "Police", "Chief", "Medic", "Nurse", "Doctor",
    "Staff", "Tequila", "Adolph", "Unknown", "Isis", "My", "Little", "Love", "Bud", "Christian"]) {
    for (const variant of [word, word.toUpperCase(), word.toLowerCase(), word.split("").join("\u0301"),
      word.replace(/./g, "$&$&"), word + "-A", "B'" + word]) {
      assert.deepEqual(checkName(variant), nothing);
    }
    for (let i = 1; i < word.length; i++) {
      assert.deepEqual(checkName(word.slice(0, i) + "-" + word.slice(i)), nothing);
    }
  }
  for (const badBreak of ["Tit-us", "Mitc-hell", "Mitc’Héll"]) assert.deepEqual(checkName(badBreak), nothing);
});

test("Scene Safe owner review keeps crew and common spellings private", () => {
  for (const raw of ["Tom", "Bill", "Dave", "Mary", "Susan", "Jen", "Kenny", "Mylie",
    "Gabby", "Braeden", "Kalista", "Audrey"]) {
    assert.equal(checkName(raw, "scene-safe").kind, "pending");
    assert.equal(checkName(raw.toUpperCase(), "scene-safe").kind, "pending");
  }
  for (const raw of ["Bob", "Bobby", "Jerry", "Randy", "Willie", "Christian", "Faith", "Jade"]) {
    for (const name of [raw, raw.toUpperCase(), raw.slice(0, 1) + "’" + raw.slice(1)]) {
      assert.deepEqual(checkName(name, "scene-safe"), {kind: "drop", key: "", display: ""});
    }
  }
});

test("unlisted spellings and lookalikes never inherit a listed spelling's approval", () => {
  const lookalikes = ["Јose", "Jοse", "Jøse", "J-ose", "J’ose", "Jooose", "JöseX", "JＯＳＥ",
    "J\u202eose", "Jo\u2060se", "Jos\u00ade", "Jo\ufe0fse", "J0se", "José\0", "Jósε"];
  const fixture = Array.from({length: 256}, (_, index) =>
    "Zevq" + String.fromCharCode(97 + (index >> 4), 97 + (index & 15)));
  for (const game of ["scene-safe", "stand-clear", "epi-route"] as const) {
    for (const spelling of [...fixture, ...lookalikes]) {
      const result = checkName(spelling, game);
      assert.ok(result.kind === "pending" || result.kind === "drop");
      if (result.kind === "pending") assert.deepEqual(checkName(result.display, game), result);
      else assert.deepEqual(result, {kind: "drop", key: "", display: ""});
    }
  }
});

test("all 576 alias combinations are enumerated, clean and stable", () => {
  const hashes = new Set(blocked);
  const labels = new Set<string>();
  for (const first of ["Sleepy", "Sunny", "Brisk", "Merry", "Cozy", "Happy", "Nimble", "Jolly"]) {
    for (const second of ["Badger", "Panda", "Otter", "Penguin", "Bunny", "Gecko", "Koala", "Turtle"]) {
      const pair = first + " " + second;
      assert.equal(forbiddenPart(pair.toLowerCase().replace(" ", "-"), hashes), false);
      for (let digit = 1; digit <= 9; digit++) {
        const value = pair + " " + digit;
        const name = checkName(value);
        assert.deepEqual(name, { kind: "alias", display: value.toUpperCase(), key: value.toLowerCase() });
        assert.ok(isAlias(name.display) && validShape(name.display));
        labels.add(name.display);
      }
    }
  }
  assert.equal(labels.size, 576);
  assert.equal(aliasFor("same"), aliasFor("same"));
  for (let i = 0; i < 2048; i++) assert.ok(labels.has(aliasFor(String(i))));
  for (const fake of ["Sleepy Badger 77", "Sleepy  Badger 1", "Sleeping Panda 1", "Sleepy Badger 7\n"]) {
    assert.equal(validShape(fake), false);
  }
});


test("the route accepts letters and enumerated aliases only, without changing other games", () => {
  for (const name of ["D’Amia", "Anne-Marie", "D'ana"]) {
    assert.equal(validShape(name, "scene-safe"), true);
    assert.equal(validShape(name, "epi-route"), false);
    assert.equal(checkName(name, "epi-route").kind, "drop");
  }
  assert.equal(checkName("José", "epi-route").kind, "approved");
  assert.equal(checkName(aliasFor("sample"), "epi-route").kind, "alias");
});
