"use client";

import { FormEvent, useEffect, useState } from "react";

export function BoardRenameForm({
  title,
  onSave,
}: {
  title: string;
  onSave: (title: string) => Promise<void>;
}) {
  const [value, setValue] = useState(title);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValue(title);
  }, [title]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim();

    if (!trimmed || trimmed === title) {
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
    <form
      onSubmit={handleSubmit}
      className="mt-2 flex max-w-xl flex-col gap-2 sm:flex-row sm:items-center"
    >
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="input"
        aria-label="Board title"
      />
      <button
        type="submit"
        disabled={saving || !value.trim() || value.trim() === title}
        className="btn btn-secondary shrink-0"
      >
        {saving ? "Saving..." : "Rename board"}
      </button>
    </form>
  );
}
