import assert from "node:assert/strict";
import test from "node:test";
import {
  durablePan,
  publicSaveFailureLog,
  staged,
  StagedSaveError,
} from "@/lib/registration/save-diagnostics";

test("durablePan maps blank PAN to SQL null and keeps a valid PAN", () => {
  assert.equal(durablePan(""), null);
  assert.equal(durablePan("   "), null);
  assert.equal(durablePan(null), null);
  assert.equal(durablePan(undefined), null);
  assert.equal(durablePan("PQRSX1234L"), "PQRSX1234L");
});

test("durablePan rejects an invalid PAN without returning it", () => {
  assert.throws(() => durablePan("not-a-pan"), /Database request failed \(pan\)/);
  assert.throws(() => durablePan("ABCDE1234"), /Database request failed \(pan\)/);
});

test("public save failure logs are stage/status only", async () => {
  await assert.rejects(async () => {
    await staged("schools", async () => {
      throw new Error("Database request failed (400)");
    });
  }, StagedSaveError);
  try {
    await staged("schools", async () => {
      throw new Error("Database request failed (400)");
    });
  } catch (error) {
    const log = publicSaveFailureLog(error);
    assert.deepEqual(log, { stage: "schools", category: "http", status: 400 });
    assert.equal(JSON.stringify(log).includes("Database request failed"), false);
    assert.equal(error instanceof Error && error.message, "Database request failed (400)");
  }
});
