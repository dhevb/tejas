export const PREVIEW_URL_CLASSIFICATIONS = ["preview-ref", "production-ref", "other", "unavailable"] as const;

export type PreviewUrlClassification = (typeof PREVIEW_URL_CLASSIFICATIONS)[number];

/** Compare a Supabase URL's project label. The URL itself is never returned. */
export function classifyPreviewSupabaseUrl(raw: string | undefined): PreviewUrlClassification {
  try {
    if (typeof raw !== "string" || raw.trim() === "") return "unavailable";
    const url = new URL(raw.trim());
    if (url.protocol !== "https:" || !url.hostname) return "unavailable";
    const suffix = ".supabase.co";
    const host = url.hostname.toLowerCase();
    if (!host.endsWith(suffix)) return "unavailable";
    const ref = host.slice(0, -suffix.length);
    if (!/^[a-z0-9]{20}$/.test(ref)) return "unavailable";
    if (ref === "nbeslngnrsagarosuaab") return "preview-ref";
    if (ref === "zapccpipwxduzlnvjdmy") return "production-ref";
    return "other";
  } catch {
    return "unavailable";
  }
}
