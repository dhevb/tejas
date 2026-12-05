const PREVIEW_HOST = "nbeslngnrsagarosuaab.supabase.co";

/** Status-only labels. Callers must not attach response bodies or credentials. */
export function classifyCredentialAcceptance(status: number): string {
  if (status === 200) return "accepted 200";
  if (status === 401 || status === 403) return `rejected ${status}`;
  if (!Number.isInteger(status) || status < 100 || status > 599) return "inconclusive";
  return `inconclusive ${status}`;
}

/**
 * Accept only the already verified Preview origin. Any other host, including
 * Production, returns null so the caller makes no request.
 */
export function verifiedPreviewRestUrl(origin: string | null): string | null {
  if (!origin) return null;
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    if (url.hostname !== PREVIEW_HOST) return null;
    if (url.origin !== `https://${PREVIEW_HOST}`) return null;
    return `${url.origin}/rest/v1/`;
  } catch {
    return null;
  }
}
