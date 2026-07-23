"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type BoardSummary = {
  id: string;
  title: string;
  role: string;
  createdAt: string;
};

export default function BoardsPage() {
  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadBoards() {
      try {
        const data = await apiFetch<{ boards: BoardSummary[] }>("/api/boards");
        setBoards(data.boards);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Failed to load boards");
      } finally {
        setLoading(false);
      }
    }

    void loadBoards();
  }, []);

  if (loading) {
    return <p className="text-sm text-zinc-500">Loading boards...</p>;
  }

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Boards</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Your Kanban boards will appear here.
          </p>
        </div>
      </div>

      {boards.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center">
          <p className="text-sm text-zinc-600">No boards yet.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {boards.map((board) => (
            <li
              key={board.id}
              className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
            >
              <h2 className="text-lg font-medium text-zinc-900">{board.title}</h2>
              <p className="mt-2 text-xs uppercase tracking-wide text-zinc-500">
                {board.role}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
