"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Question = { number: number; section: string; prompt: string; options: { key: string; text: string }[] };

type Passage = { title: string; text: string };

function storageKey(attemptId: string) {
  return `tejas-attempt-${attemptId}`;
}

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function TestRunner({ testId, passage }: { testId: string; passage?: Passage | null }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [expiresAt, setExpiresAt] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [now, setNow] = useState(() => Date.now());
  const [confirming, setConfirming] = useState(false);
  const submittedRef = useRef(false);

  useEffect(() => {
    if (!expiresAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);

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
    setConfirming(false);
    submittedRef.current = false;
    // Restore any answers saved on this device for this attempt. This is a
    // typing convenience only — the server decides the final score.
    try {
      const raw = window.localStorage.getItem(storageKey(body.attemptId));
      if (raw) {
        const saved = JSON.parse(raw) as { answers?: Record<string, string>; expiresAt?: string };
        if (saved && saved.expiresAt === (body.expiresAt || "") && saved.answers) {
          setAnswers(saved.answers);
        }
      }
    } catch {
      // Saved answers are optional; ignore storage errors.
    }
  }

  function choose(number: number, key: string) {
    setAnswers((previous) => {
      const next = { ...previous, [String(number)]: key };
      try {
        window.localStorage.setItem(
          storageKey(attemptId),
          JSON.stringify({ attemptId, answers: next, expiresAt }),
        );
      } catch {
        // Storage may be unavailable; the answer still counts on screen.
      }
      return next;
    });
  }

  async function submitAnswers() {
    if (!questions || !attemptId || submittedRef.current) return;
    submittedRef.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/learn/tests/${testId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, answers }),
      });
      const body = (await response.json()) as { ok?: boolean; error?: string; attemptId?: string };
      if (!response.ok || !body.ok || !body.attemptId) {
        submittedRef.current = false;
        setPending(false);
        setError(body.error || "The answers could not be submitted.");
        return;
      }
      try {
        window.localStorage.removeItem(storageKey(attemptId));
      } catch {
        // Ignore storage errors after a successful submit.
      }
      router.push(`/learn/attempts/${body.attemptId}`);
      router.refresh();
    } catch {
      submittedRef.current = false;
      setPending(false);
      setError("The answers could not be submitted.");
    }
  }

  const submitRef = useRef(submitAnswers);
  submitRef.current = submitAnswers;

  const remainingMs = expiresAt ? new Date(expiresAt).getTime() - now : 0;

  useEffect(() => {
    if (!expiresAt || !questions) return;
    if (remainingMs <= 0 && !submittedRef.current) {
      void submitRef.current();
    }
  }, [remainingMs, expiresAt, questions]);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!questions) return;
    const unanswered = questions.filter((question) => !answers[String(question.number)]).length;
    if (unanswered > 0 && !confirming) {
      setConfirming(true);
      return;
    }
    void submitAnswers();
  }

  if (!questions) {
    return (
      <div className="mt-6">
        {error ? <p className="mb-3 text-sm text-tejas-error" role="alert">{error}</p> : null}
        <Button type="button" onClick={start} disabled={pending}>{pending ? "Starting" : "Start the test"}</Button>
      </div>
    );
  }

  const unansweredCount = questions.filter((question) => !answers[String(question.number)]).length;
  let section = "";
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-6">
      <div className="rounded-2xl border border-tejas-border bg-tejas-ivory p-4 text-sm">
        <p className="font-bold text-tejas-ink">
          Time left: <span role="timer" aria-live="off">{expiresAt ? formatRemaining(remainingMs) : "—"}</span>
        </p>
        <p className="mt-1 text-tejas-muted">
          The test ends at {new Date(expiresAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST and submits itself when the time runs out. The answer key stays hidden until you submit.
        </p>
        <p className="mt-2 font-semibold text-tejas-ink" role="note">
          Don&apos;t close this page or sign in on another device while the test is running.
        </p>
      </div>
      {questions.map((question) => {
        const showSection = question.section !== section;
        section = question.section;
        return (
          <fieldset key={question.number} className="rounded-2xl border border-tejas-border bg-white p-4">
            {showSection ? <legend className="px-1 text-sm font-semibold text-tejas-saffron">{question.section}</legend> : <legend className="sr-only">Question {question.number}</legend>}
            {showSection && passage && /^Section C\b/i.test(question.section) ? (
              <div className="mb-3 rounded-xl bg-tejas-ivory p-3 text-sm leading-relaxed text-tejas-ink">
                <p className="font-semibold">{passage.title}</p>
                {passage.text.split(/\n{2,}/).map((paragraph, index) => (
                  <p key={index} className="mt-2 whitespace-pre-line">{paragraph}</p>
                ))}
              </div>
            ) : null}
            <p className="font-semibold text-tejas-ink">{question.number}. {question.prompt}</p>
            <div className="mt-3 space-y-2">
              {question.options.map((option) => (
                <label key={option.key} className="flex gap-2 text-sm">
                  <input
                    type="radio"
                    name={`q${question.number}`}
                    value={option.key}
                    checked={answers[String(question.number)] === option.key}
                    onChange={() => choose(question.number, option.key)}
                  />
                  <span>({option.key}) {option.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
      {error ? <p className="text-sm text-tejas-error" role="alert">{error}</p> : null}
      {confirming ? (
        <div className="rounded-2xl border border-tejas-saffron/50 bg-white p-4 text-sm" role="alertdialog" aria-label="Unanswered questions">
          <p className="font-semibold text-tejas-ink">
            {unansweredCount} question{unansweredCount === 1 ? "" : "s"} unanswered. Unanswered questions get no marks. Submit anyway?
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button type="button" onClick={() => void submitAnswers()} disabled={pending}>{pending ? "Submitting" : "Submit anyway"}</Button>
            <Button type="button" variant="outline" onClick={() => setConfirming(false)}>Keep answering</Button>
          </div>
        </div>
      ) : (
        <Button type="submit" disabled={pending}>{pending ? "Submitting" : "Submit answers"}</Button>
      )}
    </form>
  );
}
