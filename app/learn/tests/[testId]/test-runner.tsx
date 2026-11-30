"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Question = { number: number; section: string; prompt: string; options: { key: string; text: string }[] };

type Passage = { title: string; text: string };

/** Section C (reading comprehension) questions share one passage. */
function isReadingQuestion(question: Question): boolean {
  return /^Section C\b/i.test(question.section);
}

function PassageBody({ passage }: { passage: Passage }) {
  return (
    <div className="mt-2 space-y-2 text-sm leading-relaxed text-tejas-ink">
      <p className="font-semibold">{passage.title}</p>
      {passage.text.split(/\n{2,}/).map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">{paragraph}</p>
      ))}
    </div>
  );
}

export function TestRunner({ testId, passage }: { testId: string; passage?: Passage | null }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [expiresAt, setExpiresAt] = useState("");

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
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!questions) return;
    const form = new FormData(event.currentTarget);
    const answers: Record<string, string> = {};
    for (const question of questions) {
      const value = form.get(`q${question.number}`);
      if (typeof value === "string") answers[String(question.number)] = value;
    }
    setPending(true);
    const response = await fetch(`/api/learn/tests/${testId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId, answers }),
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

  let section = "";
  const readingNumbers = questions.filter(isReadingQuestion).map((question) => question.number);
  const firstReading = readingNumbers.length ? Math.min(...readingNumbers) : null;
  const lastReading = readingNumbers.length ? Math.max(...readingNumbers) : null;
  const hasPassage = Boolean(passage?.title?.trim() && passage?.text?.trim());
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-6">
      <p className="text-sm text-tejas-muted">Time runs until {new Date(expiresAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST. The answer key stays hidden until you submit.</p>
      {questions.map((question) => {
        const showSection = question.section !== section;
        section = question.section;
        return (
          <fieldset key={question.number} className="rounded-2xl border border-tejas-border bg-white p-4">
            {showSection ? <legend className="px-1 text-sm font-semibold text-tejas-saffron">{question.section}</legend> : <legend className="sr-only">Question {question.number}</legend>}
            {hasPassage && passage && isReadingQuestion(question) ? (
              question.number === firstReading ? (
                <details open className="mb-3 rounded-xl border border-tejas-border bg-tejas-ivory/50 p-3" data-testid="rc-passage">
                  <summary className="cursor-pointer text-sm font-semibold text-tejas-blue">
                    Reading passage for Questions {firstReading}–{lastReading} (tap to hide or show)
                  </summary>
                  <PassageBody passage={passage} />
                </details>
              ) : (
                <details className="mb-3 rounded-xl border border-tejas-border p-3" data-testid="rc-passage-again">
                  <summary className="cursor-pointer text-sm font-semibold text-tejas-blue">Show the reading passage again</summary>
                  <PassageBody passage={passage} />
                </details>
              )
            ) : null}
            <p className="font-semibold text-tejas-ink">{question.number}. {question.prompt}</p>
            <div className="mt-3 space-y-2">
              {question.options.map((option) => (
                <label key={option.key} className="flex gap-2 text-sm">
                  <input type="radio" name={`q${question.number}`} value={option.key} required />
                  <span>({option.key}) {option.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
      {error ? <p className="text-sm text-tejas-error" role="alert">{error}</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Submitting" : "Submit answers"}</Button>
    </form>
  );
}
