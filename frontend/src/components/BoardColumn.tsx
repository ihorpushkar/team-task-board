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
  onRenameColumn,
}: {
  column: Column;
  tasks: Task[];
  onAddTask: (columnId: string) => void;
  onEditTask: (task: Task) => void;
  onRenameColumn?: (columnId: string, title: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnDropId(column.id),
  });

  return (
    <section
      className={`kanban-column ${isOver ? "kanban-column-drop-active" : ""}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="min-w-0 truncate text-sm font-semibold text-[var(--text)]">
          {column.title}
        </h2>
        <div className="flex shrink-0 items-center gap-1">
          {onRenameColumn ? (
            <button
              type="button"
              onClick={() => {
                const next = window.prompt("Column title", column.title);

                if (next?.trim() && next.trim() !== column.title) {
                  onRenameColumn(column.id, next.trim());
                }
              }}
              className="btn btn-ghost px-1.5 py-0.5 text-[10px] uppercase tracking-wide"
            >
              Rename
            </button>
          ) : null}
          <span className="chip chip-neutral">{tasks.length}</span>
        </div>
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
