import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { applyOverviewResult, createOverviewLoader, shouldRefreshOnSectionChange } from "./staff-overview-refresh";

test("overview refresh replaces stale state and keeps data when refresh fails", async () => {
  const responses = [
    { status: 200, body: { ok: true, publishedBooks: 0 } },
    { status: 200, body: { ok: true, publishedBooks: 18 } },
    { status: 503, body: { ok: false, error: "The inventory could not be loaded." } },
  ];
  let calls = 0;
  const loader = createOverviewLoader<{ ok: boolean; publishedBooks: number }>(async () => {
    const next = responses[calls];
    calls += 1;
    return { status: next.status, json: async () => next.body };
  });

  let displayed: { publishedBooks: number } | null = null;
  let error = "";
  const first = applyOverviewResult(displayed, await loader.load());
  displayed = first.overview;
  error = first.error;
  assert.equal(displayed?.publishedBooks, 0);
  assert.equal(error, "");

  const refreshed = applyOverviewResult(displayed, await loader.load());
  displayed = refreshed.overview;
  error = refreshed.error;
  assert.equal(displayed?.publishedBooks, 18);
  assert.equal(error, "");

  const failed = applyOverviewResult(displayed, await loader.load());
  assert.equal(failed.overview?.publishedBooks, 18);
  assert.equal(failed.error, "The inventory could not be loaded.");
  assert.equal(loader.fetchCount(), 3);
});

test("overview refresh shares one request while a load is in flight", async () => {
  let release: (() => void) | undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  let calls = 0;
  const loader = createOverviewLoader(async () => {
    calls += 1;
    await gate;
    return { status: 200, json: async () => ({ ok: true, publishedBooks: 18 }) };
  });
  const first = loader.load();
  const second = loader.load();
  assert.equal(first, second);
  release?.();
  const applied = applyOverviewResult(null, await first);
  assert.equal(applied.overview && "publishedBooks" in applied.overview ? applied.overview.publishedBooks : null, 18);
  assert.equal(calls, 1);
  assert.equal(loader.fetchCount(), 1);
});

test("returning to Overview requests a fresh load and a failed sign-in clears it", () => {
  assert.equal(shouldRefreshOnSectionChange("inventory", "overview"), true);
  assert.equal(shouldRefreshOnSectionChange("overview", "overview"), false);
  assert.equal(shouldRefreshOnSectionChange("overview", "inventory"), false);
  const cleared = applyOverviewResult({ publishedBooks: 18 }, { status: 401, ok: false, overview: null, error: "" });
  assert.equal(cleared.overview, null);
  assert.equal(cleared.error, "Sign in again.");
  const source = readFileSync(new URL("../../app/learn/staff/staff-console.tsx", import.meta.url), "utf8");
  assert.equal(source.includes("shouldRefreshOnSectionChange"), true);
  assert.equal(source.includes("Refresh overview"), true);
  assert.equal(source.includes("Refreshing the latest inventory"), true);
});
