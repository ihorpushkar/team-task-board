"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useMemo, useState } from "react";
import { useHorizontalDragScroll } from "@/hooks/useHorizontalDragScroll";
import { getColumnTasks } from "@/lib/taskOrder";
import { useBoardStore } from "@/store/boardStore";
import type { Column, Task } from "@/types/board";
import { BoardColumn } from "./BoardColumn";
import { AddColumnCard } from "./AddColumnCard";
import { TaskCard } from "./TaskCard";

function getColumnIdFromOver(overId: string, tasks: Task[]) {
  if (overId.startsWith("column:")) {
    return overId.replace("column:", "");
  }

  const overTask = tasks.find((task) => task.id === overId);
  return overTask?.columnId ?? null;
}

export function KanbanBoard({
  columns,
  tasks,
  onAddTask,
  onEditTask,
  onMoveError,
  onRenameColumn,
  onDeleteColumn,
  onAddColumn,
}: {
  columns: Column[];
  tasks: Task[];
  onAddTask: (columnId: string) => void;
  onEditTask: (task: Task) => void;
  onMoveError?: (message: string) => void;
  onRenameColumn?: (columnId: string, title: string) => void | Promise<void>;
  onDeleteColumn?: (columnId: string) => void;
  onAddColumn?: (title: string) => void | Promise<void>;
}) {
  const moveTask = useBoardStore((state) => state.moveTask);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [addingColumn, setAddingColumn] = useState(false);
  const trackRef = useHorizontalDragScroll<HTMLDivElement>();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const sortedColumns = useMemo(
    () => [...columns].sort((a, b) => a.order - b.order),
    [columns]
  );

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((entry) => entry.id === event.active.id);
    setActiveTask(task ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || active.id === over.id) {
      return;
    }

    const activeTaskItem = tasks.find((task) => task.id === active.id);

    if (!activeTaskItem) {
      return;
    }

    const overColumnId = getColumnIdFromOver(String(over.id), tasks);

    if (!overColumnId) {
      return;
    }

    const targetTasks = getColumnTasks(tasks, overColumnId);
    let targetOrder = targetTasks.length;

    if (!String(over.id).startsWith("column:")) {
      const overIndex = targetTasks.findIndex((task) => task.id === over.id);

      if (overIndex >= 0) {
        targetOrder = overIndex;
      }
    }

    if (
      activeTaskItem.columnId === overColumnId &&
      activeTaskItem.order < targetOrder
    ) {
      targetOrder -= 1;
    }

    try {
      await moveTask(String(active.id), overColumnId, targetOrder);
    } catch (caught) {
      onMoveError?.(
        caught instanceof Error ? caught.message : "Failed to move task"
      );
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div ref={trackRef} className="kanban-track">
        {sortedColumns.map((column) => {
          const columnTasks = getColumnTasks(tasks, column.id);
          const taskIds = columnTasks.map((task) => task.id);

          return (
            <SortableContext
              key={column.id}
              id={column.id}
              items={taskIds}
              strategy={verticalListSortingStrategy}
            >
              <BoardColumn
                column={column}
                tasks={columnTasks}
                onAddTask={onAddTask}
                onEditTask={onEditTask}
                onRenameColumn={onRenameColumn}
                onDeleteColumn={onDeleteColumn}
                canDeleteColumn={sortedColumns.length > 1}
              />
            </SortableContext>
          );
        })}
        {onAddColumn && addingColumn ? (
          <AddColumnCard
            onCancel={() => setAddingColumn(false)}
            onAdd={async (title) => {
              await onAddColumn(title);
              setAddingColumn(false);
            }}
          />
        ) : null}
        {onAddColumn && !addingColumn ? (
          <button
            type="button"
            onClick={() => setAddingColumn(true)}
            className="kanban-add-column"
            data-no-drag-scroll
          >
            + Add column
          </button>
        ) : null}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="w-[min(100%,20rem)] rotate-1 cursor-grabbing">
            <TaskCard task={activeTask} onClick={() => undefined} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
