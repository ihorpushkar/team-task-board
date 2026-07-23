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
    <section
      className={`kanban-column ${isOver ? "kanban-column-drop-active" : ""}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="truncate text-sm font-semibold text-[var(--text)]">
          {column.title}
        </h2>
        <span className="chip chip-neutral">{tasks.length}</span>
      </div>

      <div ref={setNodeRef} className="flex min-h-[140px] flex-1 flex-col gap-2">
        {tasks.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--border-strong)] px-3 py-6 text-center text-xs text-[var(--text-muted)]">
            Drop tasks here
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
        className="btn btn-ghost mt-3 w-full border-dashed"
      >
        Add task
      </button>
    </section>
  );
}
