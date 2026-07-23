"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { BoardColumn } from "@/components/BoardColumn";
import { MemberAvatars } from "@/components/MemberAvatars";
import { TaskModal } from "@/components/TaskModal";
import { useBoardStore } from "@/store/boardStore";
import type { Task } from "@/types/board";

export default function BoardDetailPage() {
  const params = useParams<{ id: string }>();
  const boardId = params.id;

  const activeBoard = useBoardStore((state) => state.activeBoard);
  const loadingBoard = useBoardStore((state) => state.loadingBoard);
  const error = useBoardStore((state) => state.error);
  const fetchBoard = useBoardStore((state) => state.fetchBoard);
  const clearActiveBoard = useBoardStore((state) => state.clearActiveBoard);
  const createTask = useBoardStore((state) => state.createTask);
  const updateTask = useBoardStore((state) => state.updateTask);
  const deleteTask = useBoardStore((state) => state.deleteTask);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [activeColumnId, setActiveColumnId] = useState<string | undefined>();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  useEffect(() => {
    if (!boardId) {
      return;
    }

    void fetchBoard(boardId);

    return () => {
      clearActiveBoard();
    };
  }, [boardId, fetchBoard, clearActiveBoard]);

  function openCreateModal(columnId: string) {
    setModalMode("create");
    setActiveColumnId(columnId);
    setActiveTask(null);
    setModalOpen(true);
  }

  function openEditModal(task: Task) {
    setModalMode("edit");
    setActiveTask(task);
    setActiveColumnId(task.columnId);
    setModalOpen(true);
  }

  if (loadingBoard && !activeBoard) {
    return <p className="text-sm text-zinc-500">Loading board...</p>;
  }

  if (error && !activeBoard) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!activeBoard) {
    return null;
  }

  const memberUsers = activeBoard.members.map((member) => member.user);
  const sortedColumns = [...activeBoard.columns].sort(
    (a, b) => a.order - b.order
  );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/boards"
            className="text-sm text-zinc-500 hover:text-zinc-800"
          >
            Back to boards
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-900">
            {activeBoard.board.title}
          </h1>
        </div>
        <MemberAvatars members={memberUsers} />
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {sortedColumns.map((column) => (
          <BoardColumn
            key={column.id}
            column={column}
            tasks={activeBoard.tasks}
            onAddTask={openCreateModal}
            onEditTask={openEditModal}
          />
        ))}
      </div>

      <TaskModal
        open={modalOpen}
        mode={modalMode}
        columns={sortedColumns}
        members={activeBoard.members}
        initialColumnId={activeColumnId}
        task={activeTask}
        onClose={() => setModalOpen(false)}
        onSave={async (values) => {
          if (modalMode === "create") {
            await createTask(values.columnId, {
              title: values.title,
              description: values.description,
              assigneeId: values.assigneeId,
              dueDate: values.dueDate,
            });
            return;
          }

          if (!activeTask) {
            return;
          }

          await updateTask(activeTask.id, values);
        }}
        onDelete={
          modalMode === "edit" && activeTask
            ? async () => {
                await deleteTask(activeTask.id);
              }
            : undefined
        }
      />
    </div>
  );
}
