import type { Task } from "@/types/board";

export function getColumnTasks(tasks: Task[], columnId: string) {
  return tasks
    .filter((task) => task.columnId === columnId)
    .sort((a, b) => a.order - b.order);
}

export function applyTaskMove(
  tasks: Task[],
  taskId: string,
  columnId: string,
  order: number
) {
  const moving = tasks.find((task) => task.id === taskId);

  if (!moving) {
    return tasks;
  }

  const sourceColumnId = moving.columnId;
  const remaining = tasks.filter((task) => task.id !== taskId);

  const targetColumnTasks = getColumnTasks(remaining, columnId);
  const clampedOrder = Math.max(0, Math.min(order, targetColumnTasks.length));

  targetColumnTasks.splice(clampedOrder, 0, {
    ...moving,
    columnId,
  });

  const normalizedTarget = targetColumnTasks.map((task, index) => ({
    ...task,
    columnId,
    order: index,
  }));

  const normalizedSource = getColumnTasks(remaining, sourceColumnId).map(
    (task, index) => ({
      ...task,
      order: index,
    })
  );

  const untouched = remaining.filter(
    (task) =>
      task.columnId !== columnId && task.columnId !== sourceColumnId
  );

  if (sourceColumnId === columnId) {
    return [...untouched, ...normalizedTarget];
  }

  return [...untouched, ...normalizedSource, ...normalizedTarget];
}
