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
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
      >
        Members ({members.length})
      </button>

      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg">
          <ul className="max-h-48 space-y-2 overflow-y-auto">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between gap-2 rounded-md bg-zinc-50 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {member.user.name}
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    {member.user.email}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wide text-zinc-500">
                    {member.role}
                  </span>
                  {isOwner && member.role !== "OWNER" ? (
                    <button
                      type="button"
                      onClick={() => void onRemove(member.userId)}
                      className="text-xs text-red-600 hover:underline"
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
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none ring-zinc-400 focus:ring-2"
              />
              {error ? <p className="text-xs text-red-600">{error}</p> : null}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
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
