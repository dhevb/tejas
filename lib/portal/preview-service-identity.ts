const PREVIEW_REF = "nbeslngnrsagarosuaab";
const REF_RE = /^[a-z0-9]{20}$/;
const ROLES = new Set(["anon", "authenticated", "service_role"]);

export type PreviewServiceIdentity = {
  ok: boolean;
  result: "pass" | "missing" | "not-jwt" | "mismatch";
  ref: string | null;
  role: string | null;
};

/** Decode only the ref and role claims. Never returns the token or any other claim. */
export function previewServiceIdentity(token: string | null): PreviewServiceIdentity {
  if (!token) return { ok: false, result: "missing", ref: null, role: null };
  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => part.length === 0)) {
    return { ok: false, result: "not-jwt", ref: null, role: null };
  }
  try {
    const segment = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = segment + "=".repeat((4 - (segment.length % 4)) % 4);
    const payload: unknown = JSON.parse(Buffer.from(padded, "base64").toString("utf8"));
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return { ok: false, result: "not-jwt", ref: null, role: null };
    }
    const record = payload as Record<string, unknown>;
    const ref = typeof record.ref === "string" && REF_RE.test(record.ref) ? record.ref : null;
    const role = typeof record.role === "string" && ROLES.has(record.role) ? record.role : null;
    if (ref === PREVIEW_REF && role === "service_role") {
      return { ok: true, result: "pass", ref, role };
    }
    return { ok: false, result: "mismatch", ref, role };
  } catch {
    return { ok: false, result: "not-jwt", ref: null, role: null };
  }
}
