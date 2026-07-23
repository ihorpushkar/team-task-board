"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { BoardsListSkeleton } from "@/components/BoardSkeleton";
import { Toast } from "@/components/Toast";
import { useBoardStore } from "@/store/boardStore";

export default function BoardsPage() {
  const boards = useBoardStore((state) => state.boards);
  const fetchBoards = useBoardStore((state) => state.fetchBoards);
  const createBoard = useBoardStore((state) => state.createBoard);
  const deleteBoard = useBoardStore((state) => state.deleteBoard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
      setToastMessage("Board created");
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Failed to create board";
      setError(message);
      setToastMessage(message);
    } finally {
      setCreating(false);
    }
  }

  async function handleDeleteBoard(boardId: string, boardTitle: string) {
    const confirmed = window.confirm(
      `Delete board "${boardTitle}"? All columns and tasks will be removed.`
    );

    if (!confirmed) {
      return;
    }

    setError(null);

    try {
      await deleteBoard(boardId);
      setToastMessage("Board deleted");
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Failed to delete board";
      setError(message);
      setToastMessage(message);
    }
  }

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-44" />
        <div className="skeleton mt-2 h-4 w-72" />
        <BoardsListSkeleton />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="page-title">Boards</h1>
          <p className="page-subtitle">
            Open a board or create a new one for your team.
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="surface flex w-full max-w-xl flex-col gap-2 rounded-xl p-2 sm:flex-row lg:max-w-md"
        >
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="New board title"
            className="input border-transparent bg-transparent"
          />
          <button type="submit" disabled={creating} className="btn btn-primary shrink-0">
            Create
          </button>
        </form>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-[color-mix(in_srgb,var(--danger)_40%,var(--border))] bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger-text)]">
          {error}
        </div>
      ) : null}

      {boards.length === 0 ? (
        <div className="empty-state mt-8">
          <p className="text-sm font-medium text-[var(--text)]">No boards yet</p>
          <p className="mt-2 text-sm">
            Create your first board to start planning tasks.
          </p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {boards.map((board) => (
            <li key={board.id} className="surface-card p-5">
              <div className="flex items-start justify-between gap-3">
                <Link
                  href={`/boards/${board.slug}`}
                  className="min-w-0 flex-1 transition hover:opacity-90"
                >
                  <h2 className="text-lg font-medium tracking-tight text-[var(--text)]">
                    {board.title}
                  </h2>
                  <p className="chip chip-neutral mt-3">{board.role}</p>
                </Link>
                {board.role === "OWNER" ? (
                  <button
                    type="button"
                    onClick={() => void handleDeleteBoard(board.id, board.title)}
                    className="btn btn-danger shrink-0 px-2.5 py-1.5 text-xs"
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      {toastMessage ? (
        <Toast
          message={toastMessage}
          tone={toastMessage.toLowerCase().includes("fail") ? "error" : "success"}
          onClose={() => setToastMessage(null)}
        />
      ) : null}
    </div>
  );
}
