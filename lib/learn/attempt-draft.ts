export type DraftStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export type TimerCue = "none" | "two-minutes" | "thirty-seconds" | "ended";

const CHOICES = new Set(["A", "B", "C", "D"]);

function safeId(value: string): boolean {
  return /^[A-Za-z0-9-]{8,80}$/.test(value);
}

/** Local draft key. It is not submission evidence. */
export function attemptDraftKey(studentId: string, attemptId: string): string | null {
  if (!safeId(studentId) || !safeId(attemptId)) return null;
  return `tejas-attempt-draft:v1:${studentId}:${attemptId}`;
}

export function timerCue(remainingMs: number): TimerCue {
  if (remainingMs <= 0) return "ended";
  if (remainingMs <= 30_000) return "thirty-seconds";
  if (remainingMs <= 120_000) return "two-minutes";
  return "none";
}

export function cleanDraftAnswers(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object") return {};
  const answers: Record<string, string> = {};
  for (const [number, choice] of Object.entries(value as Record<string, unknown>)) {
    if (!/^\d{1,3}$/.test(number) || typeof choice !== "string" || !CHOICES.has(choice)) continue;
    answers[number] = choice;
  }
  return answers;
}

export function readAttemptDraft(store: DraftStore, studentId: string, attemptId: string): Record<string, string> | null {
  const key = attemptDraftKey(studentId, attemptId);
  if (!key) return null;
  const raw = store.getItem(key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { studentId?: unknown; attemptId?: unknown; answers?: unknown };
    if (parsed.studentId !== studentId || parsed.attemptId !== attemptId) return null;
    return cleanDraftAnswers(parsed.answers);
  } catch {
    return null;
  }
}

export function saveAttemptDraft(store: DraftStore, studentId: string, attemptId: string, answers: Record<string, string>): boolean {
  const key = attemptDraftKey(studentId, attemptId);
  if (!key) return false;
  store.setItem(key, JSON.stringify({
    studentId,
    attemptId,
    answers: cleanDraftAnswers(answers),
    savedAt: new Date().toISOString(),
  }));
  return true;
}

export function clearAttemptDraft(store: DraftStore, studentId: string, attemptId: string): void {
  const key = attemptDraftKey(studentId, attemptId);
  if (key) store.removeItem(key);
}
