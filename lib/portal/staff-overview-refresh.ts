export type OverviewLoadOutcome<T> = {
  status: number;
  ok: boolean;
  overview: T | null;
  error: string;
};

export function applyOverviewResult<T>(current: T | null, result: OverviewLoadOutcome<T>): { overview: T | null; error: string } {
  if (result.status === 401) return { overview: null, error: "Sign in again." };
  if (!result.ok || result.overview == null) {
    return { overview: current, error: result.error || "The inventory could not be loaded." };
  }
  return { overview: result.overview, error: "" };
}

export function shouldRefreshOnSectionChange(current: string, next: string): boolean {
  return next === "overview" && current !== "overview";
}

type FetchLike = (input: string, init?: { cache?: "no-store" }) => Promise<{ status: number; json: () => Promise<unknown> }>;

export function createOverviewLoader<T>(fetchImpl: FetchLike) {
  let flight: Promise<OverviewLoadOutcome<T>> | null = null;
  let fetches = 0;

  function load(): Promise<OverviewLoadOutcome<T>> {
    if (flight) return flight;
    const run = (async (): Promise<OverviewLoadOutcome<T>> => {
      try {
        fetches += 1;
        const response = await fetchImpl("/api/learn/staff/overview", { cache: "no-store" });
        if (response.status === 401) {
          return { status: 401, ok: false, overview: null, error: "Sign in again." };
        }
        const body = (await response.json()) as { ok?: boolean; error?: string };
        if (response.status !== 200 || !body.ok) {
          return {
            status: response.status,
            ok: false,
            overview: null,
            error: body.error || "The inventory could not be loaded.",
          };
        }
        return { status: response.status, ok: true, overview: body as T, error: "" };
      } catch {
        return { status: 0, ok: false, overview: null, error: "The inventory could not be loaded." };
      }
    })();
    flight = run;
    // Both handlers observe the promise. A bare finally() would reject again
    // when run rejects, and void would leave that second rejection unhandled.
    void run.then(
      () => {
        if (flight === run) flight = null;
      },
      () => {
        if (flight === run) flight = null;
      },
    );
    return run;
  }

  return {
    load,
    fetchCount: () => fetches,
  };
}
