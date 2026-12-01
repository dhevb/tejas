"use client";

import { useEffect, useState } from "react";

type Status = { open: boolean; message: string; cutoffAt: string };

export function useRegistrationOpen(): { loading: boolean; open: boolean; message: string } {
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(true);
  const [message, setMessage] = useState("Registration remains open.");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/register/status", { cache: "no-store" });
        if (!res.ok) throw new Error("status");
        const data = (await res.json()) as Status;
        if (!cancelled) {
          setOpen(Boolean(data.open));
          setMessage(typeof data.message === "string" ? data.message : "Registration is now closed.");
        }
      } catch {
        if (!cancelled) {
          // CTA visibility fails open; submission APIs still enforce the cutoff.
          setOpen(true);
          setMessage("Registration remains open.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    const id = window.setInterval(() => void load(), 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return { loading, open, message };
}
