"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Question = { number: number; section: string; prompt: string; options: { key: string; text: string }[] };

function remainingLabel(expiresAt: string, now: number): string {
  const end = Date.parse(expiresAt);
  if (Number.isNaN(end)) return "The finish time was not supplied.";
  const remaining = Math.max(0, end - now);
  if (remaining === 0) return "The allotted time has ended. Submit so the server can record this attempt.";
  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const clock = [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
  return `Time remaining ${clock}`;
}

export function TestRunner({ testId }: { testId: string }) {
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
    setAttemptId(body.attemptId);
    setQuestions(body.questions);
    setExpiresAt(body.expiresAt || "");
    setAnswers({});
  }

  async function submitAnswers() {
    if (!questions) return;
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
      setError(body.error || "The answers could not be submitted.");
      return;
    }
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
        <p className="mt-1 text-tejas-muted">Unanswered questions: {unanswered} of {questions.length}. The answer key stays hidden until you submit.</p>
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
