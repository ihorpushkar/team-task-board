"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AssigneeFilter,
  type AssigneeFilterValue,
} from "@/components/AssigneeFilter";
import { BoardDetailSkeleton } from "@/components/BoardSkeleton";
import { KanbanBoard } from "@/components/KanbanBoard";
import { MemberAvatars } from "@/components/MemberAvatars";
import { MembersPanel } from "@/components/MembersPanel";
import { TaskModal } from "@/components/TaskModal";
import { Toast } from "@/components/Toast";
import { useBoardStore } from "@/store/boardStore";
import type { Task } from "@/types/board";

function toServerFilter(value: AssigneeFilterValue) {
  if (value === "all") {
    return undefined;
  }

  return { assigneeId: value };
}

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
  const inviteMember = useBoardStore((state) => state.inviteMember);
  const removeMember = useBoardStore((state) => state.removeMember);

  const [assigneeFilter, setAssigneeFilter] =
    useState<AssigneeFilterValue>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [activeColumnId, setActiveColumnId] = useState<string | undefined>();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadBoard = useCallback(
    async (filterValue: AssigneeFilterValue) => {
      if (!boardId) {
        return;
      }

      await fetchBoard(boardId, toServerFilter(filterValue));
    },
    [boardId, fetchBoard]
  );

  useEffect(() => {
    return () => {
      clearActiveBoard();
    };
  }, [clearActiveBoard]);

  useEffect(() => {
    void loadBoard(assigneeFilter);
  }, [assigneeFilter, loadBoard]);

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
    return <BoardDetailSkeleton />;
  }

  if (error && !activeBoard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!activeBoard || !boardId) {
    return null;
  }

  const memberUsers = activeBoard.members.map((member) => member.user);
  const sortedColumns = [...activeBoard.columns].sort(
    (a, b) => a.order - b.order
  );
  const isOwner = activeBoard.board.role === "OWNER";
  const hasFilter = assigneeFilter !== "all";
  const noFilterResults = hasFilter && activeBoard.tasks.length === 0;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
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

        <div className="flex flex-wrap items-center gap-3">
          <AssigneeFilter
            members={activeBoard.members}
            value={assigneeFilter}
            onChange={setAssigneeFilter}
          />
          <MembersPanel
            members={activeBoard.members}
            isOwner={isOwner}
            onInvite={async (email) => {
              try {
                await inviteMember(boardId, email);
                setToastMessage("Member invited");
              } catch (caught) {
                setToastMessage(
                  caught instanceof Error ? caught.message : "Invite failed"
                );
                throw caught;
              }
            }}
            onRemove={async (userId) => {
              try {
                await removeMember(boardId, userId);
                setToastMessage("Member removed");
              } catch (caught) {
                setToastMessage(
                  caught instanceof Error ? caught.message : "Remove failed"
                );
                throw caught;
              }
            }}
          />
          <MemberAvatars members={memberUsers} />
        </div>
      </div>

      {noFilterResults ? (
        <div className="mb-4 rounded-xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-600">
          No tasks match this assignee filter.
        </div>
      ) : null}

      <KanbanBoard
        columns={sortedColumns}
        tasks={activeBoard.tasks}
        onAddTask={openCreateModal}
        onEditTask={openEditModal}
        onMoveError={(message) => setToastMessage(message)}
      />

      <TaskModal
        open={modalOpen}
        mode={modalMode}
        columns={sortedColumns}
        members={activeBoard.members}
        initialColumnId={activeColumnId}
        task={activeTask}
        onClose={() => setModalOpen(false)}
        onSave={async (values) => {
          try {
            if (modalMode === "create") {
              await createTask(values.columnId, {
                title: values.title,
                description: values.description,
                assigneeId: values.assigneeId,
                dueDate: values.dueDate,
              });
              await loadBoard(assigneeFilter);
              return;
            }

            if (!activeTask) {
              return;
            }

            await updateTask(activeTask.id, values);
          } catch (caught) {
            setToastMessage(
              caught instanceof Error ? caught.message : "Failed to save task"
            );
            throw caught;
          }
        }}
        onDelete={
          modalMode === "edit" && activeTask
            ? async () => {
                try {
                  await deleteTask(activeTask.id);
                } catch (caught) {
                  setToastMessage(
                    caught instanceof Error
                      ? caught.message
                      : "Failed to delete task"
                  );
                  throw caught;
                }
              }
            : undefined
        }
      />

      {toastMessage ? (
        <Toast
          message={toastMessage}
          tone={toastMessage.toLowerCase().includes("fail") ? "error" : "success"}
          onClose={() => setToastMessage(null)}
        />
      ) : null}
    </div>
  );
}
