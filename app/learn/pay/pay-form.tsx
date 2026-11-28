"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/registration/fee";
import type { StreamId } from "@/lib/registration/schema";

const fieldClass = "mt-1 w-full rounded-xl border border-tejas-border bg-white px-3 py-2.5 text-base";

type PayOption = {
  streamId: StreamId;
  streamName: string;
  amountInr: number;
  includedMockTests: number;
};

export function PayForm({
  options,
  defaultSelected,
}: {
  options: PayOption[];
  defaultSelected: StreamId[];
}) {
  const initial = defaultSelected[0] ?? options[0]?.streamId ?? null;
  const [selected, setSelected] = useState<StreamId | null>(initial);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const total = useMemo(
    () => options.find((item) => item.streamId === selected)?.amountInr ?? 0,
    [options, selected],
  );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!selected) {
      setError("Select one unpaid subject. / एक अवैतनिक विषय चुनें।");
      return;
    }
    setPending(true);
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    form.set("streamIds", selected);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25_000);
    try {
      const response = await fetch("/api/learn/pay", {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      const text = await response.text();
      type PayResponse = {
        ok?: boolean;
        error?: string;
        outcome?: string;
        reason?: string;
        verificationLabel?: string;
        amountDue?: number;
      };
      let body: PayResponse | null = null;
      try {
        body = text ? (JSON.parse(text) as PayResponse) : null;
      } catch {
        body = null;
      }
      if (!response.ok || !body?.ok) {
        setError(body?.error || "The payment proof could not be saved. / भुगतान प्रमाण सहेजा नहीं जा सका।");
        return;
      }
      if (body.outcome === "automatic") {
        setMessage(
          `${body.reason ?? "Payment approved from the screenshot match."} Access opens for this subject only when published. Screenshot match is not a bank-statement confirmation. / केवल इस विषय के लिए; बैंक स्टेटमेंट पुष्टि नहीं है।`,
        );
      } else {
        setMessage(
          `${body.reason ?? "Payment proof saved (Reported)."} The e-book stays locked until verification. Reported ≠ Verified. / प्रमाण दर्ज (Reported)। सत्यापन (Verified) के बाद ही ई-बुक खुलेगी।`,
        );
      }
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "AbortError";
      setError(
        timedOut
          ? "The request timed out. Try again. / समय समाप्त — फिर कोशिश करें।"
          : "The payment proof could not be confirmed. Check the connection and try again.",
      );
    } finally {
      clearTimeout(timer);
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4" encType="multipart/form-data">
      <div className="rounded-2xl border border-tejas-border bg-tejas-blue/5 px-3 py-3 text-sm text-tejas-ink">
        <p className="font-semibold">Parent guide · अभिभावक गाइड</p>
        <ol className="mt-2 list-decimal space-y-1 pl-4 text-tejas-muted">
          <li>Transfer exactly ₹49 for one subject only (separate transfer per subject).</li>
          <li>Copy the bank UTR exactly — do not change letters or spaces.</li>
          <li>Upload a clear screenshot of the successful payment.</li>
          <li>
            <strong>Reported</strong> = proof received. <strong>Verified</strong> = TEJAS accepted it. E-book opens only after verification (and when published).
          </li>
        </ol>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Subject to pay for · विषय (एक UTR = एक विषय)</legend>
        <p className="text-xs text-tejas-muted">
          Already purchased subjects are not listed. Do not reuse an old UTR for another subject.
        </p>
        {options.map((option) => (
          <label key={option.streamId} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-tejas-border px-3 py-3 text-sm">
            <input
              type="radio"
              className="mt-1 size-4"
              name="payStream"
              checked={selected === option.streamId}
              onChange={() => setSelected(option.streamId)}
            />
            <span>
              <span className="font-semibold text-tejas-ink">{option.streamName}</span>
              <span className="mt-1 block text-tejas-muted">
                {formatInr(option.amountInr)} · {option.includedMockTests} mock tests
              </span>
            </span>
          </label>
        ))}
        <p className="text-sm font-semibold text-tejas-blue">Amount for this UTR: {formatInr(total)}</p>
      </fieldset>
      <label className="block text-sm font-semibold">
        UTR / transaction reference · यूटीआर
        <input
          className={fieldClass}
          name="transactionReference"
          required
          minLength={6}
          placeholder="Example: 123456789012"
        />
        <span className="mt-1 block text-xs text-tejas-muted">Copy from the bank SMS/app exactly. Usually 12+ characters.</span>
      </label>
      <label className="block text-sm font-semibold">
        Payment screenshot · भुगतान स्क्रीनशॉट (JPG or PNG)
        <input className={fieldClass} name="receipt" type="file" required accept=".jpg,.jpeg,.png,image/jpeg,image/png" />
      </label>
      <p className="text-xs leading-relaxed text-tejas-muted">
        Both screenshot and UTR are required. Automatic approval needs matching UTR, beneficiary, amount and success status in the image. That is screenshot-based, not bank confirmation.
      </p>
      {error ? <p className="text-sm text-tejas-error" role="alert">{error}</p> : null}
      {message ? <p className="text-sm text-tejas-emerald" role="status">{message}</p> : null}
      <Button type="submit" disabled={pending || !selected}>
        {pending ? "Uploading…" : "Submit screenshot and UTR · जमा करें"}
      </Button>
    </form>
  );
}
