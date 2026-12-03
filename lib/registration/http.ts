const buckets = new Map<string, { n: number; reset: number }>();

const IPV4_RE =
  /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)$/;
// Practical IPv6 (compressed forms allowed); reject empty / garbage.
const IPV6_RE = /^[0-9a-f:]+$/i;

function normalizeIpCandidate(raw: string): string | null {
  let value = raw.trim();
  if (!value) return null;
  // Strip surrounding brackets used for IPv6 literals.
  if (value.startsWith("[") && value.endsWith("]")) {
    value = value.slice(1, -1).trim();
  }
  // Strip optional :port on IPv4 only (e.g. 203.0.113.10:443).
  const ipv4Port = value.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
  if (ipv4Port) value = ipv4Port[1];
  // IPv4-mapped IPv6
  const mapped = value.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i);
  if (mapped) value = mapped[1];
  if (IPV4_RE.test(value)) return value;
  if (value.includes(":") && IPV6_RE.test(value) && value.length <= 45) return value.toLowerCase();
  return null;
}

function firstValidIpFromHeader(headerValue: string | null): string | null {
  if (!headerValue) return null;
  for (const part of headerValue.split(",")) {
    const ip = normalizeIpCandidate(part);
    if (ip) return ip;
  }
  return null;
}

/**
 * Resolve a trustworthy client IP for rate limiting.
 *
 * On Vercel: only trust platform-injected `x-vercel-forwarded-for`.
 * Never prefer an arbitrary leftmost `x-forwarded-for` value (spoofable when not
 * overwritten by the platform, and ambiguous under proxies).
 *
 * Off Vercel (local/dev): allow `x-real-ip`, then a single valid forwarded IP,
 * else `"local"` so unit tests and single-instance dev can proceed.
 *
 * Returns null when a trustworthy IP cannot be established (callers must fail closed).
 */
export function trustedClientIp(request: Request): string | null {
  const vercelForwarded = firstValidIpFromHeader(request.headers.get("x-vercel-forwarded-for"));
  if (vercelForwarded) return vercelForwarded;

  if (process.env.VERCEL === "1") {
    // Do not fall back to client-supplied x-forwarded-for on Vercel.
    return null;
  }

  const realIp = firstValidIpFromHeader(request.headers.get("x-real-ip"));
  if (realIp) return realIp;

  const forwarded = firstValidIpFromHeader(request.headers.get("x-forwarded-for"));
  if (forwarded) return forwarded;

  // Local/dev only: preserve opaque non-IP XFF labels for test bucket isolation.
  // Never accepted on Vercel (fail closed above). Not treated as a verified network IP.
  const rawForwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  if (rawForwarded && /^[A-Za-z0-9._:-]{1,64}$/.test(rawForwarded)) {
    return `dev:${rawForwarded}`;
  }

  return "local";
}

/**
 * Rate-limit bucket key derived from {@link trustedClientIp}.
 * Returns null when the IP cannot be trusted — callers must fail closed (not silently bucket as "local").
 */
export function clientKey(request: Request): string | null {
  return trustedClientIp(request);
}

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  if (bucket.n >= limit) return false;
  bucket.n += 1;
  return true;
}

/**
 * Record one FAILED attempt against `key` and report whether the caller is
 * now over the failure limit. Unlike {@link rateLimit} (which counts every
 * request), this only counts failures, so legitimate successful sign-ins are
 * never throttled by it. Returns true when limited.
 */
export function recordFailedAttempt(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs });
    return limit <= 1;
  }
  bucket.n += 1;
  return bucket.n >= limit;
}

/** Test-only helper. Do not call from production handlers. */
export function resetRateLimitBucketsForTests(): void {
  buckets.clear();
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function noStore(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
