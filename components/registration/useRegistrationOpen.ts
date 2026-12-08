"use client";

import { useEffect, useState } from "react";
import {
  isOlympiadRegistrationOpen,
  REGISTRATION_CLOSED_MESSAGE,
} from "@/lib/registration/registration-window";

type Status = { open: boolean; message: string; cutoffAt: string };

function statusFromCutoff(): { open: boolean; message: string } {
  const open = isOlympiadRegistrationOpen();
  return {
    open,
    message: open ? "Registration remains open." : REGISTRATION_CLOSED_MESSAGE,
  };
}

export function useRegistrationOpen(): { loading: boolean; open: boolean; message: string } {
  const initial = statusFromCutoff();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(initial.open);
  const [message, setMessage] = useState(initial.message);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/register/status", { cache: "no-store" });
        if (!res.ok) throw new Error("status");
        const data = (await res.json()) as Status;
        if (!cancelled) {
          setOpen(Boolean(data.open));
          setMessage(typeof data.message === "string" ? data.message : REGISTRATION_CLOSED_MESSAGE);
        }
      } catch {
        if (!cancelled) {
          // Keep the same cutoff the submission APIs enforce. Do not show "Register Now" after the close.
          const fallback = statusFromCutoff();
          setOpen(fallback.open);
          setMessage(fallback.message);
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
