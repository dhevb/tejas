import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  attemptDraftKey,
  clearAttemptDraft,
  readAttemptDraft,
  saveAttemptDraft,
  timerCue,
  type DraftStore,
} from "./attempt-draft";

function memoryStore(): DraftStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => { data.set(key, value); },
    removeItem: (key) => { data.delete(key); },
  };
}

const student = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const attempt = "33333333-3333-4333-8333-333333333333";
const nextAttempt = "44444444-4444-4444-8444-444444444444";

test("timer warnings change at two minutes, thirty seconds, and zero", () => {
  assert.equal(timerCue(120_001), "none");
  assert.equal(timerCue(120_000), "two-minutes");
  assert.equal(timerCue(30_001), "two-minutes");
  assert.equal(timerCue(30_000), "thirty-seconds");
  assert.equal(timerCue(1), "thirty-seconds");
  assert.equal(timerCue(0), "ended");
  assert.equal(timerCue(-1), "ended");
});

test("a draft restores only for the same student and attempt", () => {
  const store = memoryStore();
  assert.equal(saveAttemptDraft(store, student, attempt, { "1": "A", "2": "Z", "x": "B" }), true);
  assert.deepEqual(readAttemptDraft(store, student, attempt), { "1": "A" });
  assert.equal(readAttemptDraft(store, other, attempt), null);
  assert.equal(readAttemptDraft(store, student, nextAttempt), null);
  assert.equal(store.data.size, 1);
  clearAttemptDraft(store, student, attempt);
  assert.equal(readAttemptDraft(store, student, attempt), null);
  assert.equal(attemptDraftKey("short", attempt), null);
});

test("the runner treats the server response as the only submission result", () => {
  const source = readFileSync("app/learn/tests/[testId]/test-runner.tsx", "utf8");
  assert.match(source, /clearAttemptDraft/);
  assert.match(source, /The server did not accept this submission/);
  assert.match(source, /They have not been submitted/);
  assert.equal(source.includes("answers were submitted"), false);
  assert.match(source, /saveAttemptDraft/);
  assert.match(source, /readAttemptDraft/);
  const store = readFileSync("lib/portal/store.ts", "utf8");
  const expiry = store.slice(store.indexOf("export async function submitAttempt"), store.indexOf("export async function readOwnAttempt"));
  assert.match(expiry, /The time allowed for this attempt has ended/);
  assert.equal(expiry.includes("retake"), false);
});
