import assert from "node:assert/strict";
import test from "node:test";
import {
  advanceWinner,
  BracketError,
  completeMatch,
  validateBracketDefinition,
  verifyMatch,
  type BracketActor,
  type BracketDefinition,
} from "@/lib/bracket/core";

const owner: BracketActor = { id: "owner-1", role: "owner" };
const staff: BracketActor = { id: "staff-1", role: "staff" };
const student: BracketActor = { id: "stu-1", role: "student" };
const AT = "2026-12-03T00:00:00.000Z";

/** A generic configured graph (two openers feeding one later match). No format is implied. */
function sampleDef(): BracketDefinition {
  return {
    id: "b1",
    title: "Sample configured bracket",
    entrants: ["e1", "e2", "e3", "e4"],
    matches: [
      { id: "m1", label: "Match 1", slots: ["e1", "e2"], winner: null, status: "scheduled", completionKey: null },
      { id: "m2", label: "Match 2", slots: ["e3", "e4"], winner: null, status: "scheduled", completionKey: null },
      { id: "m3", label: "Match 3", slots: [null, null], winner: null, status: "scheduled", completionKey: null },
    ],
    edges: [
      { fromMatchId: "m1", toMatchId: "m3", slot: 0 },
      { fromMatchId: "m2", toMatchId: "m3", slot: 1 },
    ],
  };
}

function expectCode(fn: () => unknown, code: string) {
  assert.throws(fn, (err: unknown) => err instanceof BracketError && err.code === code);
}

test("a well-formed configured graph validates clean", () => {
  assert.deepEqual(validateBracketDefinition(sampleDef()), []);
});

test("invalid configurations are rejected with reasons", () => {
  const dup = sampleDef();
  dup.entrants.push("e1");
  assert.match(validateBracketDefinition(dup).join(" "), /duplicate entrant/);

  const self = sampleDef();
  self.matches[0].slots = ["e1", "e1"];
  assert.match(validateBracketDefinition(self).join(" "), /itself/);

  const unknown = sampleDef();
  unknown.matches[0].slots = ["e1", "ghost"];
  assert.match(validateBracketDefinition(unknown).join(" "), /unknown entrant/);

  const dangling = sampleDef();
  dangling.edges.push({ fromMatchId: "m1", toMatchId: "nope", slot: 0 });
  const problems = validateBracketDefinition(dangling).join(" ");
  assert.match(problems, /unknown match/);

  const doubleFed = sampleDef();
  doubleFed.edges.push({ fromMatchId: "m2", toMatchId: "m3", slot: 0 });
  assert.match(validateBracketDefinition(doubleFed).join(" "), /fed twice/);

  const cyclic = sampleDef();
  cyclic.edges.push({ fromMatchId: "m3", toMatchId: "m1", slot: 0 });
  assert.match(validateBracketDefinition(cyclic).join(" "), /cycle/);

  const badWinner = sampleDef();
  badWinner.matches[0] = { ...badWinner.matches[0], status: "completed", winner: "e3", completionKey: "k" };
  assert.match(validateBracketDefinition(badWinner).join(" "), /not a participant/);
});

test("only the Owner may complete, verify or advance", () => {
  const def = sampleDef();
  expectCode(() => completeMatch(def, "m1", "e1", { actor: staff, idempotencyKey: "k1", at: AT }), "FORBIDDEN");
  expectCode(() => completeMatch(def, "m1", "e1", { actor: student, idempotencyKey: "k1", at: AT }), "FORBIDDEN");
  expectCode(() => verifyMatch(def, "m1", { actor: staff, at: AT }), "FORBIDDEN");
  expectCode(() => advanceWinner(def, "m1", { actor: student, at: AT }), "FORBIDDEN");
});

test("completion requires both participants and a participating winner", () => {
  const def = sampleDef();
  expectCode(() => completeMatch(def, "m3", "e1", { actor: owner, idempotencyKey: "k", at: AT }), "PARTICIPANTS_NOT_SET");
  expectCode(() => completeMatch(def, "m1", "e3", { actor: owner, idempotencyKey: "k", at: AT }), "WINNER_NOT_PARTICIPANT");
  expectCode(() => completeMatch(def, "m1", "e1", { actor: owner, idempotencyKey: " ", at: AT }), "KEY_REQUIRED");
  expectCode(() => completeMatch(def, "nope", "e1", { actor: owner, idempotencyKey: "k", at: AT }), "MATCH_NOT_FOUND");
});

test("duplicate completion: same key is a safe no-op, conflicting retry is rejected", () => {
  const first = completeMatch(sampleDef(), "m1", "e1", { actor: owner, idempotencyKey: "req-1", at: AT });
  assert.equal(first.alreadyApplied, false);
  assert.equal(first.event?.action, "complete");

  const retry = completeMatch(first.def, "m1", "e1", { actor: owner, idempotencyKey: "req-1", at: AT });
  assert.equal(retry.alreadyApplied, true);
  assert.equal(retry.event, null);

  expectCode(
    () => completeMatch(first.def, "m1", "e2", { actor: owner, idempotencyKey: "req-1", at: AT }),
    "ALREADY_COMPLETED",
  );
  expectCode(
    () => completeMatch(first.def, "m1", "e1", { actor: owner, idempotencyKey: "req-2", at: AT }),
    "ALREADY_COMPLETED",
  );
});

test("progression is deterministic: complete -> verify -> advance, in that order only", () => {
  let def = sampleDef();
  expectCode(() => verifyMatch(def, "m1", { actor: owner, at: AT }), "NOT_COMPLETED");
  expectCode(() => advanceWinner(def, "m1", { actor: owner, at: AT }), "NOT_VERIFIED");

  def = completeMatch(def, "m1", "e2", { actor: owner, idempotencyKey: "k1", at: AT }).def;
  expectCode(() => advanceWinner(def, "m1", { actor: owner, at: AT }), "NOT_VERIFIED");

  const verified = verifyMatch(def, "m1", { actor: owner, at: AT });
  assert.equal(verified.event?.action, "verify");
  def = verified.def;
  assert.equal(verifyMatch(def, "m1", { actor: owner, at: AT }).alreadyApplied, true);

  const advanced = advanceWinner(def, "m1", { actor: owner, at: AT });
  def = advanced.def;
  assert.equal(def.matches.find((m) => m.id === "m3")?.slots[0], "e2");
  // Re-advancing is a safe no-op (retry/race safe).
  assert.equal(advanceWinner(def, "m1", { actor: owner, at: AT }).alreadyApplied, true);

  // Second opener completes the downstream participants; the downstream match can then run.
  def = completeMatch(def, "m2", "e3", { actor: owner, idempotencyKey: "k2", at: AT }).def;
  def = verifyMatch(def, "m2", { actor: owner, at: AT }).def;
  def = advanceWinner(def, "m2", { actor: owner, at: AT }).def;
  assert.deepEqual(def.matches.find((m) => m.id === "m3")?.slots, ["e2", "e3"]);
  const finalDone = completeMatch(def, "m3", "e3", { actor: owner, idempotencyKey: "k3", at: AT });
  assert.equal(finalDone.def.matches.find((m) => m.id === "m3")?.winner, "e3");
  // Terminal match advance is a harmless no-op.
  const termDef = verifyMatch(finalDone.def, "m3", { actor: owner, at: AT }).def;
  assert.equal(advanceWinner(termDef, "m3", { actor: owner, at: AT }).alreadyApplied, true);
});

test("advance refuses to overwrite a different entrant in the target slot", () => {
  let def = sampleDef();
  def.matches.find((m) => m.id === "m3")!.slots = ["e4", null];
  def = completeMatch(def, "m1", "e1", { actor: owner, idempotencyKey: "k1", at: AT }).def;
  def = verifyMatch(def, "m1", { actor: owner, at: AT }).def;
  expectCode(() => advanceWinner(def, "m1", { actor: owner, at: AT }), "SLOT_CONFLICT");
});

test("the original definition is never mutated (callers keep an audit-safe copy)", () => {
  const def = sampleDef();
  const snapshot = JSON.stringify(def);
  completeMatch(def, "m1", "e1", { actor: owner, idempotencyKey: "k", at: AT });
  assert.equal(JSON.stringify(def), snapshot);
});
