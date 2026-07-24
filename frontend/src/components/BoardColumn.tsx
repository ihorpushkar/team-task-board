"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Column, Task } from "@/types/board";
import { ColumnHeader } from "./ColumnHeader";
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
  onDeleteColumn,
  canDeleteColumn = true,
}: {
  column: Column;
  tasks: Task[];
  onAddTask: (columnId: string) => void;
  onEditTask: (task: Task) => void;
  onRenameColumn?: (columnId: string, title: string) => void | Promise<void>;
  onDeleteColumn?: (columnId: string) => void;
  canDeleteColumn?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnDropId(column.id),
  });

  return (
    <section
      className={`kanban-column ${isOver ? "kanban-column-drop-active" : ""}`}
    >
      <ColumnHeader
        column={column}
        taskCount={tasks.length}
        onRename={onRenameColumn}
        onDelete={onDeleteColumn}
        canDelete={canDeleteColumn}
      />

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
