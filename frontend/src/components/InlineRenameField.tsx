"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

export function InlineRenameField({
  value,
  onSave,
  onCancel,
  label,
  inputClassName = "input py-1 text-sm",
}: {
  value: string;
  onSave: (next: string) => void | Promise<void>;
  onCancel: () => void;
  label: string;
  inputClassName?: string;
}) {
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();

    if (!trimmed || trimmed === value) {
      onCancel();
      return;
    }

    setSaving(true);

    try {
      await onSave(trimmed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-w-0 flex-1 items-center gap-1">
      <input
        ref={inputRef}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        aria-label={label}
        className={inputClassName}
        disabled={saving}
      />
      <button type="submit" disabled={saving || !draft.trim()} className="btn btn-primary px-2 py-1 text-xs">
        Save
      </button>
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="btn btn-ghost px-2 py-1 text-xs"
      >
        Cancel
      </button>
    </form>
  );
}
