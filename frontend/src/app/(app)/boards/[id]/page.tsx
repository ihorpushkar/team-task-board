"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  AssigneeFilter,
  type AssigneeFilterValue,
} from "@/components/AssigneeFilter";
import { BoardDetailSkeleton } from "@/components/BoardSkeleton";
import { BoardRenameForm } from "@/components/BoardRenameForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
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
  const router = useRouter();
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
  const deleteBoard = useBoardStore((state) => state.deleteBoard);
  const updateBoard = useBoardStore((state) => state.updateBoard);
  const createColumn = useBoardStore((state) => state.createColumn);
  const updateColumn = useBoardStore((state) => state.updateColumn);
  const deleteColumn = useBoardStore((state) => state.deleteColumn);

  const [assigneeFilter, setAssigneeFilter] =
    useState<AssigneeFilterValue>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [activeColumnId, setActiveColumnId] = useState<string | undefined>();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingBoard, setDeletingBoard] = useState(false);
  const [columnToDelete, setColumnToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deletingColumn, setDeletingColumn] = useState(false);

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

  useEffect(() => {
    if (!activeBoard || !boardId) {
      return;
    }

    if (activeBoard.board.slug !== boardId) {
      router.replace(`/boards/${activeBoard.board.slug}`);
    }
  }, [activeBoard, boardId, router]);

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

  async function handleDeleteBoard() {
    if (!activeBoard || !boardId) {
      return;
    }

    setDeletingBoard(true);

    try {
      await deleteBoard(boardId);
      router.replace("/boards");
    } catch (caught) {
      setToastMessage(
        caught instanceof Error ? caught.message : "Failed to delete board"
      );
      setDeleteDialogOpen(false);
    } finally {
      setDeletingBoard(false);
    }
  }

  async function handleDeleteColumn() {
    if (!columnToDelete) {
      return;
    }

    setDeletingColumn(true);

    try {
      await deleteColumn(columnToDelete.id);
      setToastMessage("Column deleted");
      setColumnToDelete(null);
    } catch (caught) {
      setToastMessage(
        caught instanceof Error ? caught.message : "Failed to delete column"
      );
      setColumnToDelete(null);
    } finally {
      setDeletingColumn(false);
    }
  }

  if (loadingBoard && !activeBoard) {
    return <BoardDetailSkeleton />;
  }

  if (error && !activeBoard) {
    return (
      <div className="surface-card border-[color-mix(in_srgb,var(--danger)_45%,var(--border))] bg-[var(--danger-soft)] p-6 text-sm text-[var(--danger-text)]">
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
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <Link href="/boards" className="link-accent text-sm">
            Back to boards
          </Link>
          <h1 className="page-title mt-2 truncate">{activeBoard.board.title}</h1>
          {isOwner ? (
            <>
              <BoardRenameForm
                title={activeBoard.board.title}
                onSave={async (title) => {
                  try {
                    const data = await updateBoard(boardId, title);
                    router.replace(`/boards/${data.board.slug}`);
                    setToastMessage("Board renamed");
                  } catch (caught) {
                    setToastMessage(
                      caught instanceof Error
                        ? caught.message
                        : "Failed to rename board"
                    );
                    throw caught;
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(true)}
                className="btn btn-danger mt-3"
              >
                Delete board
              </button>
            </>
          ) : null}
        </div>

        <div className="toolbar toolbar-board shrink-0 lg:justify-end">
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
        <div className="empty-state mb-4 text-sm">
          No tasks match this assignee filter.
        </div>
      ) : null}

      <KanbanBoard
        columns={sortedColumns}
        tasks={activeBoard.tasks}
        onAddTask={openCreateModal}
        onEditTask={openEditModal}
        onMoveError={(message) => setToastMessage(message)}
        onRenameColumn={async (columnId, title) => {
          try {
            await updateColumn(columnId, title);
            setToastMessage("Column renamed");
          } catch (caught) {
            setToastMessage(
              caught instanceof Error ? caught.message : "Failed to rename column"
            );
          }
        }}
        onDeleteColumn={(columnId) => {
          const column = sortedColumns.find((entry) => entry.id === columnId);

          if (column) {
            setColumnToDelete({ id: column.id, title: column.title });
          }
        }}
        onAddColumn={async (title) => {
          try {
            await createColumn(boardId, title);
            setToastMessage("Column added");
          } catch (caught) {
            setToastMessage(
              caught instanceof Error ? caught.message : "Failed to add column"
            );
            throw caught;
          }
        }}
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

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete board?"
        message={`Delete "${activeBoard.board.title}"? All columns and tasks will be removed permanently.`}
        confirmLabel="Delete board"
        loading={deletingBoard}
        onClose={() => {
          if (!deletingBoard) {
            setDeleteDialogOpen(false);
          }
        }}
        onConfirm={handleDeleteBoard}
      />

      <ConfirmDialog
        open={columnToDelete !== null}
        title="Delete column?"
        message={
          columnToDelete
            ? `Delete "${columnToDelete.title}"? Tasks in this column will move to another column.`
            : ""
        }
        confirmLabel="Delete column"
        loading={deletingColumn}
        onClose={() => {
          if (!deletingColumn) {
            setColumnToDelete(null);
          }
        }}
        onConfirm={handleDeleteColumn}
      />
    </div>
  );
}
