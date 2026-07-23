"use client";

import { useEffect, useRef } from "react";

const DEFAULT_DURATION_MS = 5000;

export function Toast({
  message,
  tone = "error",
  onClose,
  durationMs = DEFAULT_DURATION_MS,
}: {
  message: string;
  tone?: "error" | "success";
  onClose: () => void;
  durationMs?: number;
}) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onCloseRef.current();
    }, durationMs);

    return () => window.clearTimeout(timer);
  }, [message, durationMs]);

  const toneClasses =
    tone === "error"
      ? "border-[color-mix(in_srgb,var(--danger)_45%,var(--border))] bg-[var(--danger-soft)] text-[var(--danger-text)]"
      : "border-[color-mix(in_srgb,var(--success)_45%,var(--border))] bg-[var(--success-soft)] text-[var(--success-text)]";

  return (
    <div className="fixed bottom-4 right-4 z-[60] max-w-[min(100%-2rem,24rem)] sm:bottom-6 sm:right-6">
      <div
        className={`flex w-fit max-w-full flex-nowrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm shadow-2xl ${toneClasses}`}
        role="status"
        aria-live="polite"
      >
        <p className="min-w-0 truncate whitespace-nowrap">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="btn btn-ghost shrink-0 px-2 py-1 text-xs whitespace-nowrap"
        >
          Close
        </button>
      </div>
    </div>
  );
}
