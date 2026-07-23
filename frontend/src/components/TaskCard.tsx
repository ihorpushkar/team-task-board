import type { Task } from "@/types/board";
import { AssigneeBadge } from "./MemberAvatars";

function formatDueDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function isOverdue(value: string) {
  const due = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due < today;
}

export function TaskCard({
  task,
  onClick,
}: {
  task: Task;
  onClick: () => void;
}) {
  const overdue = task.dueDate ? isOverdue(task.dueDate) : false;

  return (
    <button type="button" onClick={onClick} className="task-card">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium leading-snug text-[var(--text)]">
          {task.title}
        </p>
        <AssigneeBadge assignee={task.assignee} />
      </div>
      {task.dueDate ? (
        <p className={`chip mt-2 ${overdue ? "chip-overdue" : "chip-due"}`}>
          {formatDueDate(task.dueDate)}
        </p>
      ) : null}
    </button>
  );
}
