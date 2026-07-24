"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

export function AddColumnCard({
  onAdd,
  onCancel,
}: {
  onAdd: (title: string) => void | Promise<void>;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      return;
    }

    setSubmitting(true);

    try {
      await onAdd(trimmed);
      setTitle("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="kanban-add-column kanban-add-column-form" data-no-drag-scroll>
      <form onSubmit={handleSubmit} className="flex h-full w-full flex-col gap-2">
        <label htmlFor="new-column-title" className="label">
          New column
        </label>
        <input
          id="new-column-title"
          ref={inputRef}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Column title"
          className="input"
          disabled={submitting}
        />
        <div className="mt-auto flex gap-2">
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="btn btn-primary flex-1"
          >
            {submitting ? "Adding..." : "Add"}
          </button>
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
    </section>
  );
}
