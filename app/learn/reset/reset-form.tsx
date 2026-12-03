"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const fieldClass =
  "mt-1 w-full rounded-xl border border-tejas-border bg-white px-3 py-2 text-sm text-tejas-ink shadow-sm focus:border-[#C6530A] focus:outline-none focus:ring-2 focus:ring-[#C6530A]/30";

export function ResetForm() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    // The token travels in the URL fragment so it is not sent to servers or referrers.
    const fromHash = window.location.hash.replace(/^#/, "").trim();
    if (fromHash) setToken(fromHash);
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/learn/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim(), password }),
      });
      const body = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setError(body.error ?? "This reset link is invalid or has expired.");
        return;
      }
      setDone(true);
      window.history.replaceState(null, "", window.location.pathname);
    } catch {
      setError("The reset could not be completed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-3xl border border-tejas-border bg-white p-6 shadow-tejas">
        <p className="font-semibold text-tejas-blue">Password updated</p>
        <p className="text-sm text-tejas-muted">
          Your password has been changed and every other signed-in session was signed out. Sign in with your
          registered email and the new password.
        </p>
        <Link href="/learn/login">
          <Button type="button">Go to sign in</Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-3xl border border-tejas-border bg-white p-6 shadow-tejas">
      <label className="block text-sm font-semibold text-tejas-ink">
        Reset code
        <input
          className={fieldClass}
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="Paste the code from your reset link"
          autoComplete="off"
          disabled={busy}
          required
        />
      </label>
      <label className="block text-sm font-semibold text-tejas-ink">
        New password
        <input
          className={fieldClass}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          disabled={busy}
          required
          minLength={8}
          maxLength={72}
        />
      </label>
      <label className="block text-sm font-semibold text-tejas-ink">
        Confirm new password
        <input
          className={fieldClass}
          type="password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          autoComplete="new-password"
          disabled={busy}
          required
          minLength={8}
          maxLength={72}
        />
      </label>
      {error ? (
        <p className="text-sm text-tejas-error" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={busy}>
        Set new password
      </Button>
      <p className="text-xs text-tejas-muted">
        If the link has expired, contact the TEJAS team on the registered mobile number and ask for a new reset link.
        Never share your password with anyone.
      </p>
    </form>
  );
}
