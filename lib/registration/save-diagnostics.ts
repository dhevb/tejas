/**
 * Sanitized registration-save diagnostics. Never include request bodies,
 * names, PAN, email, mobile, UTR, references, tokens, or credentials.
 */

export const SAVE_STAGES = [
  "schools",
  "principals",
  "coordinators",
  "registrations",
  "students",
  "streams",
  "payments",
  "book_orders",
  "ebooks",
  "storage_upload",
  "registration_files",
  "payment_proofs",
  "audit",
  "idempotency",
  "unknown",
] as const;

export type SaveStage = (typeof SAVE_STAGES)[number];

export type SaveFailureCategory = "http" | "shape" | "timeout" | "pan" | "unknown";

export type SaveFailureLog = {
  stage: SaveStage;
  category: SaveFailureCategory;
  status: number | null;
};

const PAN_FORMAT = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export function durablePan(value: string | null | undefined): string | null {
  const pan = typeof value === "string" ? value.trim() : "";
  if (!pan) return null;
  if (!PAN_FORMAT.test(pan)) throw new Error("Database request failed (pan)");
  return pan;
}

export function isSaveStage(value: unknown): value is SaveStage {
  return typeof value === "string" && (SAVE_STAGES as readonly string[]).includes(value);
}

export class StagedSaveError extends Error {
  readonly stage: SaveStage;
  readonly category: SaveFailureCategory;
  readonly status: number | null;

  constructor(stage: SaveStage, cause: unknown) {
    const parsed = classifySaveFailure(cause);
    const message =
      cause instanceof Error && cause.message.startsWith("Database request failed")
        ? cause.message
        : "Database request failed";
    super(message);
    this.name = "StagedSaveError";
    this.stage = stage;
    this.category = parsed.category;
    this.status = parsed.status;
    if (cause instanceof Error && cause.stack) this.stack = cause.stack;
  }
}

export function classifySaveFailure(error: unknown): SaveFailureLog {
  if (error instanceof StagedSaveError) {
    return { stage: error.stage, category: error.category, status: error.status };
  }
  const message = error instanceof Error ? error.message : "";
  const http = /Database request failed \((\d{3})\)$/.exec(message);
  if (http) return { stage: "unknown", category: "http", status: Number(http[1]) };
  if (message.includes("Database request failed (shape)")) return { stage: "unknown", category: "shape", status: null };
  if (message.includes("Database request failed (pan)")) return { stage: "unknown", category: "pan", status: null };
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return { stage: "unknown", category: "timeout", status: null };
  }
  return { stage: "unknown", category: "unknown", status: null };
}

export function publicSaveFailureLog(error: unknown): SaveFailureLog {
  const parsed = classifySaveFailure(error);
  return { stage: parsed.stage, category: parsed.category, status: parsed.status };
}

export async function staged<T>(stage: SaveStage, action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof StagedSaveError) throw error;
    throw new StagedSaveError(stage, error);
  }
}
