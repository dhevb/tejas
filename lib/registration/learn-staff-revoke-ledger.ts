import {
  getLearnStaffRedis,
  learnStaffRedisConfigured,
  learnStaffRedisKey,
  LEARN_STAFF_REVOKE_TTL_SECONDS,
} from "@/lib/registration/learn-staff-redis";

export type RevokeLedgerStatus = "clear" | "revoked" | "down" | "unconfigured";

function revokeKey(subject: string): string {
  return learnStaffRedisKey(`revoke:${subject}`);
}

/**
 * Record that cookie versions ≤ minInvalidVersion must be rejected for this subject.
 * Uses SET NX then SET IFEQ raise loop — never claims success on write failure.
 */
export async function recordLearnStaffRevoke(
  subject: string,
  minInvalidVersion: number,
): Promise<{ ok: true } | { ok: false; reason: "unconfigured" | "down" | "invalid" }> {
  if (!Number.isInteger(minInvalidVersion) || minInvalidVersion < 1) {
    return { ok: false, reason: "invalid" };
  }
  if (!learnStaffRedisConfigured()) return { ok: false, reason: "unconfigured" };
  const redis = getLearnStaffRedis();
  if (!redis) return { ok: false, reason: "unconfigured" };

  const key = revokeKey(subject);
  const next = String(minInvalidVersion);
  try {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const created = await redis.set(key, next, { nx: true, ex: LEARN_STAFF_REVOKE_TTL_SECONDS });
      if (created === "OK") return { ok: true };

      const current = await redis.get(key);
      if (current === null) continue;

      const currentVersion = Number(current);
      if (!Number.isFinite(currentVersion)) {
        // Corrupt value: try CAS replace.
        const replaced = await redis.set(key, next, { ifeq: current, ex: LEARN_STAFF_REVOKE_TTL_SECONDS });
        if (replaced === "OK") return { ok: true };
        continue;
      }
      if (currentVersion >= minInvalidVersion) {
        // Already covers this version; refresh TTL best-effort.
        await redis.expire(key, LEARN_STAFF_REVOKE_TTL_SECONDS).catch(() => undefined);
        return { ok: true };
      }
      const raised = await redis.set(key, next, { ifeq: current, ex: LEARN_STAFF_REVOKE_TTL_SECONDS });
      if (raised === "OK") return { ok: true };
    }
    return { ok: false, reason: "down" };
  } catch {
    console.error("learn staff revoke ledger write failed");
    return { ok: false, reason: "down" };
  }
}

/** Best-effort clear after a successful Postgres session bump. Failure does not undo the bump. */
export async function clearLearnStaffRevoke(subject: string): Promise<void> {
  if (!learnStaffRedisConfigured()) return;
  const redis = getLearnStaffRedis();
  if (!redis) return;
  try {
    await redis.del(revokeKey(subject));
  } catch {
    console.error("learn staff revoke ledger clear failed");
  }
}

/**
 * Check whether a cookie version is invalidated by the durable revoke ledger.
 * - unconfigured: Redis not wired (local S0 path)
 * - down: Redis configured but unreachable → callers must fail closed
 * - revoked: cookie.version ≤ ledger minInvalidVersion
 * - clear: no blocking revoke entry
 */
export async function learnStaffRevokeStatus(
  subject: string,
  cookieVersion: number,
): Promise<RevokeLedgerStatus> {
  if (!learnStaffRedisConfigured()) return "unconfigured";
  const redis = getLearnStaffRedis();
  if (!redis) return "unconfigured";
  try {
    const raw = await redis.get(revokeKey(subject));
    if (raw === null) return "clear";
    const minInvalid = Number(raw);
    if (!Number.isFinite(minInvalid)) return "revoked";
    if (cookieVersion <= minInvalid) return "revoked";
    return "clear";
  } catch {
    console.error("learn staff revoke ledger read failed");
    return "down";
  }
}
