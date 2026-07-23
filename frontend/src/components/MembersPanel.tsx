"use client";

import { FormEvent, useState } from "react";
import type { BoardMember } from "@/types/board";

export function MembersPanel({
  members,
  isOwner,
  onInvite,
  onRemove,
}: {
  members: BoardMember[];
  isOwner: boolean;
  onInvite: (email: string) => Promise<void>;
  onRemove: (userId: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onInvite(trimmed);
      setEmail("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to invite member");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="btn btn-secondary"
      >
        Members ({members.length})
      </button>

      {open ? (
        <div className="surface-card absolute right-0 z-20 mt-2 w-[min(100vw-2rem,20rem)] p-4">
          <ul className="max-h-52 space-y-2 overflow-y-auto">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text)]">
                    {member.user.name}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {member.user.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="chip chip-neutral">{member.role}</span>
                  {isOwner && member.role !== "OWNER" ? (
                    <button
                      type="button"
                      onClick={() => void onRemove(member.userId)}
                      className="text-xs text-[var(--danger)] hover:underline"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          {isOwner ? (
            <form className="mt-4 space-y-2" onSubmit={handleInvite}>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Invite by email"
                className="input"
              />
              {error ? (
                <p className="text-xs text-[var(--danger)]">{error}</p>
              ) : null}
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary w-full"
              >
                {submitting ? "Inviting..." : "Invite member"}
              </button>
            </form>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
