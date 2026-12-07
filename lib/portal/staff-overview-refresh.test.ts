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
  const loader = createOverviewLoader<{ ok: boolean; publishedBooks: number }>(async () => {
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

test("fetch and JSON failures stay handled, keep the current overview, and can be retried", async () => {
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason);
  };
  process.on("unhandledRejection", onUnhandled);
  try {
    let mode: "network" | "json" | "ok" | "unauthorized" = "network";
    let calls = 0;
    const loader = createOverviewLoader<{ ok: boolean; publishedBooks: number }>(async () => {
      calls += 1;
      if (mode === "network") throw new Error("network down");
      if (mode === "json") {
        return {
          status: 200,
          json: async () => {
            throw new SyntaxError("unexpected token");
          },
        };
      }
      if (mode === "unauthorized") {
        return { status: 401, json: async () => ({ ok: false }) };
      }
      return { status: 200, json: async () => ({ ok: true, publishedBooks: 18 }) };
    });

    const current = { publishedBooks: 18 };
    const network = applyOverviewResult(current, await loader.load());
    assert.equal(network.overview?.publishedBooks, 18);
    assert.equal(network.error, "The inventory could not be loaded.");

    mode = "json";
    const parsed = applyOverviewResult(current, await loader.load());
    assert.equal(parsed.overview?.publishedBooks, 18);
    assert.equal(parsed.error, "The inventory could not be loaded.");

    mode = "network";
    const floating = loader.load();
    floating.then(() => undefined, () => undefined);
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(unhandled.length, 0);
    await floating;

    mode = "ok";
    const recovered = applyOverviewResult(null, await loader.load());
    assert.equal(recovered.overview?.publishedBooks, 18);
    assert.equal(recovered.error, "");

    mode = "unauthorized";
    const signedOut = applyOverviewResult(current, await loader.load());
    assert.equal(signedOut.overview, null);
    assert.equal(signedOut.error, "Sign in again.");

    let release: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    let sharedCalls = 0;
    const shared = createOverviewLoader<{ ok: boolean; publishedBooks: number }>(async () => {
      sharedCalls += 1;
      await gate;
      throw new Error("shared network down");
    });
    const first = shared.load();
    const second = shared.load();
    assert.equal(first, second);
    release?.();
    const failed = applyOverviewResult(current, await first);
    assert.equal(failed.overview?.publishedBooks, 18);
    assert.equal(sharedCalls, 1);
    assert.equal(shared.fetchCount(), 1);
    const retried = await shared.load();
    assert.equal(retried.ok, false);
    assert.equal(shared.fetchCount(), 2);

    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(unhandled.length, 0);
    assert.equal(calls, 5);

    const loaderSource = readFileSync(new URL("./staff-overview-refresh.ts", import.meta.url), "utf8");
    const consoleSource = readFileSync(new URL("../../app/learn/staff/staff-console.tsx", import.meta.url), "utf8");
    assert.equal(loaderSource.includes("void run.finally"), false);
    const loadStart = consoleSource.indexOf("function load()");
    const loadEnd = consoleSource.indexOf("useEffect", loadStart);
    const loadSource = consoleSource.slice(loadStart, loadEnd);
    assert.match(loadSource, /\.catch\(/);
    assert.match(loadSource, /\.finally\(/);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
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
