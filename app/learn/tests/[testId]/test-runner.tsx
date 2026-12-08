"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  clearAttemptDraft,
  readAttemptDraft,
  saveAttemptDraft,
  timerCue,
  type DraftStore,
} from "@/lib/learn/attempt-draft";

type Question = { number: number; section: string; prompt: string; options: { key: string; text: string }[] };

function browserStore(): DraftStore | null {
  if (typeof window === "undefined") return null;
  return window.localStorage;
}

function remainingLabel(expiresAt: string, now: number): string {
  const end = Date.parse(expiresAt);
  if (Number.isNaN(end)) return "The finish time was not supplied.";
  const remaining = end - now;
  if (remaining <= 0) return "The allotted time has ended. These answers are still on this device. They have not been submitted.";
  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const clock = [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
  return `Time remaining ${clock}`;
}

function warningText(expiresAt: string, now: number): string {
  const end = Date.parse(expiresAt);
  if (Number.isNaN(end)) return "";
  const cue = timerCue(end - now);
  if (cue === "two-minutes") return "Two minutes remain. Review the unanswered questions, then submit so the server can accept or reject this attempt.";
  if (cue === "thirty-seconds") return "Thirty seconds remain. A late answer is saved on this device only until the server accepts the submission.";
  if (cue === "ended") return "Time has ended. Submitting now asks the server. If the server rejects it, these answers stay on this device and are not recorded as submitted.";
  return "";
}

export function TestRunner({ testId, studentId }: { testId: string; studentId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [expiresAt, setExpiresAt] = useState("");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!questions) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [questions]);

  useEffect(() => {
    if (!attemptId) return;
    const store = browserStore();
    if (!store) return;
    saveAttemptDraft(store, studentId, attemptId, Object.fromEntries(Object.entries(answers).map(([number, value]) => [number, value])));
  }, [answers, attemptId, studentId]);

  async function start() {
    setPending(true);
    setError("");
    const response = await fetch(`/api/learn/tests/${testId}`, { method: "POST" });
    const body = (await response.json()) as { ok?: boolean; error?: string; attemptId?: string; questions?: Question[]; expiresAt?: string };
    setPending(false);
    if (!response.ok || !body.ok || !body.questions || !body.attemptId) {
      setError(body.error || "This test cannot be started.");
      return;
    }
    const store = browserStore();
    const restored = store ? readAttemptDraft(store, studentId, body.attemptId) : null;
    const next: Record<number, string> = {};
    for (const [number, value] of Object.entries(restored ?? {})) next[Number(number)] = value;
    setAttemptId(body.attemptId);
    setQuestions(body.questions);
    setExpiresAt(body.expiresAt || "");
    setAnswers(next);
  }

  async function submitAnswers() {
    if (!questions || pending) return;
    setConfirming(false);
    setPending(true);
    const response = await fetch(`/api/learn/tests/${testId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, answers: Object.fromEntries(Object.entries(answers).map(([number, value]) => [number, value])) }),
    });
    const body = (await response.json()) as { ok?: boolean; error?: string; attemptId?: string };
    setPending(false);
    if (!response.ok || !body.ok || !body.attemptId) {
      setError(`The server did not accept this submission. ${body.error || "The server did not return a status."}`);
      return;
    }
    const store = browserStore();
    if (store) clearAttemptDraft(store, studentId, attemptId);
    router.push(`/learn/attempts/${body.attemptId}`);
    router.refresh();
  }

  if (!questions) {
    return (
      <div className="mt-6">
        {error ? <p className="mb-3 text-sm text-tejas-error" role="alert">{error}</p> : null}
        <Button type="button" onClick={start} disabled={pending}>{pending ? "Starting" : "Start the test"}</Button>
      </div>
    );
  }

  const unanswered = questions.filter((question) => !answers[question.number]).length;
  const warning = warningText(expiresAt, now);
  let section = "";
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setConfirming(true);
      }}
      className="mt-6 space-y-6"
    >
      <div className="rounded-2xl border border-tejas-border bg-white p-4 text-sm" role="status">
        <p className="font-semibold text-tejas-ink">{remainingLabel(expiresAt, now)}</p>
        {warning ? <p className="mt-2 font-semibold text-tejas-saffron">{warning}</p> : null}
        <p className="mt-1 text-tejas-muted">Unanswered questions: {unanswered} of {questions.length}. Answers on this device are restored for this attempt only. The server decides whether a submission is accepted.</p>
      </div>
      {questions.map((question) => {
        const showSection = question.section !== section;
        section = question.section;
        return (
          <fieldset key={question.number} className="rounded-2xl border border-tejas-border bg-white p-4">
            {showSection ? <legend className="px-1 text-sm font-semibold text-tejas-saffron">{question.section}</legend> : <legend className="sr-only">Question {question.number}</legend>}
            <p className="font-semibold text-tejas-ink">{question.number}. {question.prompt}</p>
            <div className="mt-3 space-y-2">
              {question.options.map((option) => (
                <label key={option.key} className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={`q${question.number}`}
                    value={option.key}
                    checked={answers[question.number] === option.key}
                    onChange={() => setAnswers((current) => ({ ...current, [question.number]: option.key }))}
                  />
                  <span>({option.key}) {option.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
      {error ? <p className="text-sm text-tejas-error" role="alert">{error}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Submitting" : "Submit answers"}</Button>
      {confirming ? (
        <div className="rounded-2xl border border-tejas-border bg-tejas-ivory p-4" role="dialog" aria-labelledby="submit-confirm-title">
          <p id="submit-confirm-title" className="font-semibold text-tejas-ink">Submit these answers?</p>
          <p className="mt-2 text-sm leading-relaxed text-tejas-muted">
            {unanswered > 0
              ? `${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered. Unanswered questions are submitted blank.`
              : "Every question has a selected answer."}
            {" "}The server must accept the submission before it is recorded.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button type="button" onClick={() => void submitAnswers()} disabled={pending}>Confirm submit</Button>
            <Button type="button" variant="outline" onClick={() => setConfirming(false)} disabled={pending}>Keep reviewing</Button>
          </div>
        </div>
      ) : null}
    </form>
  );
}
