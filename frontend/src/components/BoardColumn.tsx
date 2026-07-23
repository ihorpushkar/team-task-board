import type { Column, Task } from "@/types/board";
import { TaskCard } from "./TaskCard";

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
  const columnTasks = tasks
    .filter((task) => task.columnId === column.id)
    .sort((a, b) => a.order - b.order);

  return (
    <section className="flex w-72 shrink-0 flex-col rounded-xl bg-zinc-100 p-3">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-zinc-800">{column.title}</h2>
        <span className="text-xs text-zinc-500">{columnTasks.length}</span>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        {columnTasks.map((task) => (
          <TaskCard key={task.id} task={task} onClick={() => onEditTask(task)} />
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
