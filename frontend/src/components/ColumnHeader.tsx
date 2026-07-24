"use client";

import { useState } from "react";
import type { Column } from "@/types/board";
import { InlineRenameField } from "./InlineRenameField";

export function ColumnHeader({
  column,
  taskCount,
  onRename,
  onDelete,
  canDelete = true,
}: {
  column: Column;
  taskCount: number;
  onRename?: (columnId: string, title: string) => void | Promise<void>;
  onDelete?: (columnId: string) => void;
  canDelete?: boolean;
}) {
  const [editing, setEditing] = useState(false);

  if (editing && onRename) {
    return (
      <div className="mb-3 flex items-start gap-2">
        <InlineRenameField
          value={column.title}
          label="Column title"
          onCancel={() => setEditing(false)}
          onSave={async (title) => {
            await onRename(column.id, title);
            setEditing(false);
          }}
        />
        <span className="chip chip-neutral shrink-0">{taskCount}</span>
      </div>
    );
  }

  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 className="min-w-0 truncate text-sm font-semibold text-[var(--text)]">
        {column.title}
      </h2>
      <div className="flex shrink-0 items-center gap-1">
        {onRename ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn btn-ghost px-1.5 py-0.5 text-[10px] uppercase tracking-wide"
          >
            Rename
          </button>
        ) : null}
        {onDelete && canDelete ? (
          <button
            type="button"
            onClick={() => onDelete(column.id)}
            className="btn btn-ghost px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-[var(--danger-text)]"
          >
            Delete
          </button>
        ) : null}
        <span className="chip chip-neutral">{taskCount}</span>
      </div>
    </div>
  );
}
