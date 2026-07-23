import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "@/types/board";
import { TaskCard } from "./TaskCard";

export function SortableTaskCard({
  task,
  onEdit,
}: {
  task: Task;
  onEdit: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={isDragging ? "opacity-35" : undefined}
      {...attributes}
      {...listeners}
    >
      <TaskCard task={task} onClick={onEdit} />
    </div>
  );
}
