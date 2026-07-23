"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Column, Task } from "@/types/board";
import { SortableTaskCard } from "./SortableTaskCard";

export function columnDropId(columnId: string) {
  return `column:${columnId}`;
}

export function BoardColumn({
  column,
  tasks,
  onAddTask,
  onEditTask,
}: {
  column: Column;
  tasks: Task[];
  onAddTask: (columnId: string) => void;
  onEditTask: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnDropId(column.id),
  });

  return (
    <section className="flex w-72 shrink-0 flex-col rounded-xl bg-zinc-100 p-3">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-800">{column.title}</h2>
        <span className="text-xs text-zinc-500">{tasks.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`flex min-h-[120px] flex-1 flex-col gap-2 rounded-lg p-1 transition ${
          isOver ? "bg-zinc-200/80" : ""
        }`}
      >
        {tasks.length === 0 ? (
          <p className="rounded-md border border-dashed border-zinc-300 px-3 py-6 text-center text-xs text-zinc-500">
            No tasks in this column
          </p>
        ) : null}
        {tasks.map((task) => (
          <SortableTaskCard
            key={task.id}
            task={task}
            onEdit={() => onEditTask(task)}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => onAddTask(column.id)}
        className="mt-3 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-sm text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-800"
      >
        Add task
      </button>
    </section>
  );
}
