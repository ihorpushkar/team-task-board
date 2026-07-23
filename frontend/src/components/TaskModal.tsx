"use client";

import { FormEvent, useEffect, useState } from "react";
import type { BoardMember, Column, Task } from "@/types/board";
import { clampDueDateInput, isDueDateYearValid } from "@/lib/dateInput";

type TaskModalMode = "create" | "edit";

export function TaskModal({
  open,
  mode,
  columns,
  members,
  initialColumnId,
  task,
  onClose,
  onSave,
  onDelete,
}: {
  open: boolean;
  mode: TaskModalMode;
  columns: Column[];
  members: BoardMember[];
  initialColumnId?: string;
  task?: Task | null;
  onClose: () => void;
  onSave: (values: {
    title: string;
    description: string | null;
    assigneeId: string | null;
    dueDate: string | null;
    columnId: string;
  }) => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [columnId, setColumnId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (mode === "edit" && task) {
      setTitle(task.title);
      setDescription(task.description ?? "");
      setAssigneeId(task.assigneeId ?? "");
      setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
      setColumnId(task.columnId);
      return;
    }

    setTitle("");
    setDescription("");
    setAssigneeId("");
    setDueDate("");
    setColumnId(initialColumnId ?? columns[0]?.id ?? "");
  }, [open, mode, task, initialColumnId, columns]);

  if (!open) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (dueDate && !isDueDateYearValid(dueDate)) {
        setError("Use a 4-digit year for the due date");
        setSubmitting(false);
        return;
      }

      await onSave({
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        assigneeId: assigneeId || null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        columnId,
      });
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to save task");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!onDelete) {
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onDelete();
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to delete task");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="surface-card modal-panel">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[var(--text)]">
            {mode === "create" ? "New task" : "Edit task"}
          </h2>
          <button type="button" onClick={onClose} className="btn btn-ghost px-2 py-1">
            Close
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label">Title</label>
            <input
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="input"
            />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="input min-h-[6rem] resize-y"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Column</label>
              <select
                value={columnId}
                onChange={(event) => setColumnId(event.target.value)}
                className="select"
              >
                {columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Assignee</label>
              <select
                value={assigneeId}
                onChange={(event) => setAssigneeId(event.target.value)}
                className="select"
              >
                <option value="">Unassigned</option>
                {members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {member.user.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Due date</label>
            <input
              type="date"
              value={dueDate}
              min="1000-01-01"
              max="9999-12-31"
              onChange={(event) =>
                setDueDate(clampDueDateInput(event.target.value))
              }
              className="input"
            />
          </div>

          {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
            {mode === "edit" && onDelete ? (
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={submitting}
                className="btn btn-danger"
              >
                Delete
              </button>
            ) : (
              <span className="hidden sm:block" />
            )}

            <button type="submit" disabled={submitting} className="btn btn-primary sm:ml-auto">
              {submitting ? "Saving..." : "Save task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
