"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { authResult } from "@/lib/portal/auth-result";
import { PORTAL_EBOOK_FEE_INR, portalStreams } from "@/lib/portal/model";
import { currentCycle } from "@/content/current-cycle";
import { formatInr } from "@/lib/registration/fee";
import type { StreamId } from "@/lib/registration/schema";

const fieldClass = "mt-1 w-full rounded-xl border border-tejas-border bg-white px-3 py-2.5 text-base text-tejas-ink";
const hintClass = "mt-1 text-xs text-tejas-muted";

const STEPS = [
  { id: 1, en: "Student details", hi: "विद्यार्थी विवरण" },
  { id: 2, en: "Choose subjects", hi: "विषय चुनें" },
  { id: 3, en: "Password & confirm", hi: "पासवर्ड और पुष्टि" },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const streams = useMemo(() => portalStreams(), []);
  const [step, setStep] = useState(1);
  const [selectedStreams, setSelectedStreams] = useState<StreamId[]>(["technology"]);
  const [classLevel, setClassLevel] = useState("");
  const [fullName, setFullName] = useState("");
  const [parentName, setParentName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const classOptions = useMemo(() => {
    if (selectedStreams.length === 0) return [] as number[];
    const sets = selectedStreams.map((id) => new Set(streams.find((stream) => stream.id === id)?.classes ?? []));
    const first = [...(sets[0] ?? [])];
    return first.filter((level) => sets.every((set) => set.has(level))).sort((a, b) => a - b);
  }, [selectedStreams, streams]);

  const total = selectedStreams.length * PORTAL_EBOOK_FEE_INR;

  function toggleStream(streamId: StreamId) {
    setSelectedStreams((current) => {
      const next = current.includes(streamId) ? current.filter((id) => id !== streamId) : [...current, streamId];
      return next;
    });
    setClassLevel("");
  }

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (fullName.trim().length < 2) return "Enter the student name.";
      if (parentName.trim().length < 2) return "Enter the parent or guardian name.";
      if (!/^[6-9]\d{9}$/.test(mobile.replace(/\s/g, ""))) {
        return "Enter a 10-digit Indian mobile number starting with 6–9. Example: 9876543210";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return "Enter a valid email. Example: parent@gmail.com — this email is used to log in.";
      }
      if (schoolName.trim().length < 3) return "Enter the school name.";
    }
    if (current === 2) {
      if (selectedStreams.length === 0) return "Select at least one subject (stream).";
      if (!classLevel) return "Select the student’s class.";
    }
    if (current === 3) {
      if (password.length < 8) return "Password must be at least 8 characters.";
    }
    return null;
  }

  function goNext() {
    const problem = validateStep(step);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setStep((s) => Math.min(3, s + 1));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateStep(3);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/learn/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          parentName,
          mobile,
          email,
          schoolName,
          password,
          streamId: selectedStreams[0],
          streamIds: selectedStreams,
          classLevel: Number(classLevel),
        }),
      });
      const result = await authResult(response, "The account could not be created.");
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push("/learn/dashboard");
      router.refresh();
    } catch {
      setError("The account could not be created. Check the internet connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-xl space-y-5 rounded-3xl border border-tejas-border bg-white p-5 shadow-tejas sm:p-6">
      <div className="rounded-2xl bg-tejas-blue/5 px-3 py-3 text-sm text-tejas-ink">
        <p className="font-semibold">Individual e-book account</p>
        <p className="mt-1 text-tejas-muted">
          This is <strong>not</strong> school Olympiad registration. Schools use{" "}
          <Link className="font-semibold text-tejas-blue underline" href="/schools/register">
            /schools/register
          </Link>
          .
        </p>
      </div>

      <ol className="grid grid-cols-3 gap-2" aria-label="Registration steps">
        {STEPS.map((item) => {
          const active = step === item.id;
          const done = step > item.id;
          return (
            <li
              key={item.id}
              className={`rounded-xl border px-2 py-2 text-center text-xs ${
                active ? "border-tejas-blue bg-tejas-blue text-white" : done ? "border-tejas-emerald bg-tejas-emerald/10 text-tejas-ink" : "border-tejas-border text-tejas-muted"
              }`}
            >
              <span className="block font-semibold">Step {item.id}</span>
              <span className="mt-0.5 block">{item.en}</span>
            </li>
          );
        })}
      </ol>

      {step === 1 ? (
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-tejas-ink">
            Student name
            <input className={fieldClass} value={fullName} onChange={(e) => setFullName(e.target.value)} required autoComplete="name" placeholder="Example: Ananya Sharma" />
            <span className={hintClass}>Use the name as in school records. Letters only.</span>
          </label>
          <label className="block text-sm font-semibold text-tejas-ink">
            Parent or guardian name
            <input className={fieldClass} value={parentName} onChange={(e) => setParentName(e.target.value)} required placeholder="Example: Rakesh Sharma" />
            <span className={hintClass}>We ask this so the school and TEJAS can contact a parent if needed.</span>
          </label>
          <label className="block text-sm font-semibold text-tejas-ink">
            Mobile
            <input className={fieldClass} value={mobile} onChange={(e) => setMobile(e.target.value)} required inputMode="tel" autoComplete="tel" placeholder="9876543210" />
            <span className={hintClass}>10 digits, starting with 6–9. Do not add +91.</span>
          </label>
          <label className="block text-sm font-semibold text-tejas-ink">
            Email (login ID)
            <input className={fieldClass} value={email} onChange={(e) => setEmail(e.target.value)} type="email" required autoComplete="email" placeholder="parent@gmail.com" />
            <span className={hintClass}>One email = one student account. Keep this email to log in later.</span>
          </label>
          <label className="block text-sm font-semibold text-tejas-ink">
            School name
            <input className={fieldClass} value={schoolName} onChange={(e) => setSchoolName(e.target.value)} required placeholder="Example: ABC Public School" />
          </label>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-tejas-ink">Subjects (one or more)</legend>
            <p className={hintClass}>
              Fee is <strong>{formatInr(PORTAL_EBOOK_FEE_INR)} per subject</strong>. Do not pay again for a subject you already purchased.
            </p>
            {streams.map((stream) => {
              const checked = selectedStreams.includes(stream.id);
              return (
                <label key={stream.id} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-tejas-border px-3 py-3 text-sm">
                  <input type="checkbox" className="mt-1 size-4" checked={checked} onChange={() => toggleStream(stream.id)} />
                  <span>
                    <span className="font-semibold text-tejas-ink">{stream.name}</span>
                    <span className="mt-1 block text-tejas-muted">
                      Classes {stream.classes.join(", ")} · {formatInr(PORTAL_EBOOK_FEE_INR)} · e-book + 5 mock tests
                    </span>
                  </span>
                </label>
              );
            })}
            <p className="text-sm font-semibold text-tejas-blue">
              Selected {selectedStreams.length} · Total due after transfers {formatInr(total)}
            </p>
          </fieldset>
          <label className="block text-sm font-semibold text-tejas-ink">
            Class
            <select className={fieldClass} value={classLevel} required onChange={(event) => setClassLevel(event.target.value)}>
              <option value="">Select class</option>
              {classOptions.map((level) => (
                <option key={level} value={level}>
                  Class {level}
                </option>
              ))}
            </select>
            <span className={hintClass}>Only classes common to your selected subjects are listed.</span>
          </label>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-tejas-ink">
            Create a password
            <input
              className={fieldClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
            <span className={hintClass}>Do not share the password. You will use email + password on /learn/login.</span>
          </label>
          <div className="rounded-2xl border border-tejas-border bg-tejas-blue/5 px-3 py-3 text-sm text-tejas-ink">
            <p className="font-semibold">After account creation</p>
            <ol className="mt-2 list-decimal space-y-1 pl-4 text-tejas-muted">
              <li>Open the student library (dashboard).</li>
              <li>Pay ₹49 per unpaid subject with a separate bank transfer.</li>
              <li>Submit the exact UTR and screenshot on the payment page.</li>
              <li>
                <strong>Reported</strong> means proof received; <strong>Verified</strong> means TEJAS accepted it — then the e-book can open when published.
              </li>
            </ol>
            <p className="mt-2 text-tejas-muted">
              Support: {currentCycle.olympiadEmail}
              {currentCycle.phones.map((phone) => (
                <span key={phone.tel}>
                  {" · "}
                  <a className="font-semibold text-tejas-blue underline" href={`tel:${phone.tel}`}>{phone.display}</a>
                  {" · "}
                  <a className="font-semibold text-tejas-blue underline" href={phone.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                </span>
              ))}
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-tejas-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        {step > 1 ? (
          <Button type="button" variant="outline" onClick={() => { setError(""); setStep((s) => s - 1); }}>
            Back
          </Button>
        ) : null}
        {step < 3 ? (
          <Button type="button" onClick={goNext}>
            Next
          </Button>
        ) : (
          <Button type="submit" disabled={pending || !classLevel || selectedStreams.length === 0}>
            {pending ? "Creating account…" : "Create account"}
          </Button>
        )}
      </div>
    </form>
  );
}
