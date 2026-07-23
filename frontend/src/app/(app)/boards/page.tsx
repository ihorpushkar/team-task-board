"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useBoardStore } from "@/store/boardStore";

export default function BoardsPage() {
  const boards = useBoardStore((state) => state.boards);
  const fetchBoards = useBoardStore((state) => state.fetchBoards);
  const createBoard = useBoardStore((state) => state.createBoard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        await fetchBoards();
      } catch (caught) {
        setError(
          caught instanceof Error ? caught.message : "Failed to load boards"
        );
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [fetchBoards]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      return;
    }

    setCreating(true);
    setError(null);

    try {
      await createBoard(trimmed);
      setTitle("");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Failed to create board"
      );
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-zinc-500">Loading boards...</p>;
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Boards</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Open a board or create a new one for your team.
          </p>
        </div>

        <form onSubmit={handleCreate} className="flex w-full max-w-md gap-2">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="New board title"
            className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm outline-none ring-zinc-400 focus:ring-2"
          />
          <button
            type="submit"
            disabled={creating}
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
          >
            Create
          </button>
        </form>
      </div>

      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      {boards.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center">
          <p className="text-sm text-zinc-600">No boards yet.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <li key={board.id}>
              <Link
                href={`/boards/${board.id}`}
                className="block rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-zinc-300 hover:shadow"
              >
                <h2 className="text-lg font-medium text-zinc-900">
                  {board.title}
                </h2>
                <p className="mt-2 text-xs uppercase tracking-wide text-zinc-500">
                  {board.role}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
