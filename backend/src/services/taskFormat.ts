import type { Task } from "@prisma/client";
import type { MemberUserPreview } from "../types/board.js";

export function formatTask(
  task: Task & {
    assignee: { id: string; email: string; name: string } | null;
  }
) {
  const assignee: MemberUserPreview | null = task.assignee
    ? {
        id: task.assignee.id,
        email: task.assignee.email,
        name: task.assignee.name,
      }
    : null;

  return {
    id: task.id,
    columnId: task.columnId,
    boardId: task.boardId,
    title: task.title,
    description: task.description,
    assigneeId: task.assigneeId,
    dueDate: task.dueDate,
    order: task.order,
    assignee,
  };
}

export type TaskFilter = {
  assigneeId?: string;
};

export function buildTaskWhere(filter?: TaskFilter) {
  if (!filter?.assigneeId) {
    return undefined;
  }

  if (filter.assigneeId === "unassigned") {
    return { assigneeId: null };
  }

  return { assigneeId: filter.assigneeId };
}
