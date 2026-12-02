import type { LearnStaffRedis, LearnStaffRedisSetOptions } from "@/lib/registration/learn-staff-redis";

/** In-process Redis stand-in for unit tests (not used on Vercel). */
export function createMemoryLearnStaffRedis(options?: {
  failReads?: boolean;
  failWrites?: boolean;
}): LearnStaffRedis & { store: Map<string, { value: string; expiresAt?: number }> } {
  const store = new Map<string, { value: string; expiresAt?: number }>();
  const failReads = () => Boolean(options?.failReads);
  const failWrites = () => Boolean(options?.failWrites);

  function alive(key: string): { value: string; expiresAt?: number } | null {
    const row = store.get(key);
    if (!row) return null;
    if (row.expiresAt !== undefined && row.expiresAt <= Date.now()) {
      store.delete(key);
      return null;
    }
    return row;
  }

  return {
    store,
    async get(key) {
      if (failReads()) throw new Error("redis down");
      return alive(key)?.value ?? null;
    },
    async set(key, value, opts?: LearnStaffRedisSetOptions) {
      if (failWrites()) throw new Error("redis down");
      const current = alive(key);
      if (opts?.nx && current) return null;
      if (opts?.ifeq !== undefined) {
        if (!current || current.value !== opts.ifeq) return null;
      }
      store.set(key, {
        value,
        expiresAt: typeof opts?.ex === "number" ? Date.now() + opts.ex * 1000 : current?.expiresAt,
      });
      return "OK";
    },
    async incr(key) {
      if (failWrites()) throw new Error("redis down");
      const current = alive(key);
      const next = (current ? Number(current.value) : 0) + 1;
      store.set(key, { value: String(next), expiresAt: current?.expiresAt });
      return next;
    },
    async expire(key, seconds) {
      if (failWrites()) throw new Error("redis down");
      const current = alive(key);
      if (!current) return 0;
      store.set(key, { value: current.value, expiresAt: Date.now() + seconds * 1000 });
      return 1;
    },
    async ttl(key) {
      if (failReads()) throw new Error("redis down");
      const current = alive(key);
      if (!current) return -2;
      if (current.expiresAt === undefined) return -1;
      return Math.max(0, Math.ceil((current.expiresAt - Date.now()) / 1000));
    },
    async del(...keys) {
      if (failWrites()) throw new Error("redis down");
      let n = 0;
      for (const key of keys) {
        if (store.delete(key)) n += 1;
      }
      return n;
    },
  };
}
