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
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-lg border border-zinc-200 bg-white p-3 text-left shadow-sm transition hover:border-zinc-300"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-zinc-900">{task.title}</p>
        <AssigneeBadge assignee={task.assignee} />
      </div>
      {task.dueDate ? (
        <p
          className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs ${
            overdue
              ? "bg-red-100 text-red-700"
              : "bg-zinc-100 text-zinc-600"
          }`}
        >
          {formatDueDate(task.dueDate)}
        </p>
      ) : null}
    </button>
  );
}
