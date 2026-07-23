import { MemberRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/errorHandler.js";

export async function assertBoardMember(boardId: string, userId: string) {
  const member = await prisma.member.findUnique({
    where: {
      boardId_userId: {
        boardId,
        userId,
      },
    },
  });

  if (!member) {
    throw new AppError("Board not found", 404);
  }

  return member;
}

export async function assertBoardOwner(boardId: string, userId: string) {
  const member = await assertBoardMember(boardId, userId);

  if (member.role !== MemberRole.OWNER) {
    throw new AppError("Forbidden", 403);
  }

  return member;
}

export async function assertAssigneeIsMember(
  boardId: string,
  assigneeId: string | null | undefined
) {
  if (!assigneeId) {
    return;
  }

  const member = await prisma.member.findUnique({
    where: {
      boardId_userId: {
        boardId,
        userId: assigneeId,
      },
    },
  });

  if (!member) {
    throw new AppError("Assignee is not a board member", 400);
  }
}

export async function getColumnForMember(columnId: string, userId: string) {
  const column = await prisma.column.findUnique({
    where: { id: columnId },
  });

  if (!column) {
    throw new AppError("Column not found", 404);
  }

  await assertBoardMember(column.boardId, userId);
  return column;
}

export async function getTaskForMember(taskId: string, userId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  await assertBoardMember(task.boardId, userId);
  return task;
}
