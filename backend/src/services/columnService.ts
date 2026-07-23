import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  assertBoardMember,
  getColumnForMember,
} from "./boardAccessService.js";

export async function createColumn(
  boardId: string,
  userId: string,
  title: string
) {
  await assertBoardMember(boardId, userId);

  const lastColumn = await prisma.column.findFirst({
    where: { boardId },
    orderBy: { order: "desc" },
  });

  const order = lastColumn ? lastColumn.order + 1 : 0;

  return prisma.column.create({
    data: {
      boardId,
      title,
      order,
    },
  });
}

export async function updateColumn(
  columnId: string,
  userId: string,
  input: { title?: string; order?: number }
) {
  const column = await getColumnForMember(columnId, userId);

  if (input.order !== undefined && input.order !== column.order) {
    await prisma.$transaction(async (tx) => {
      if (input.order! > column.order) {
        await tx.column.updateMany({
          where: {
            boardId: column.boardId,
            order: { gt: column.order, lte: input.order },
          },
          data: { order: { decrement: 1 } },
        });
      } else {
        await tx.column.updateMany({
          where: {
            boardId: column.boardId,
            order: { gte: input.order, lt: column.order },
          },
          data: { order: { increment: 1 } },
        });
      }

      await tx.column.update({
        where: { id: columnId },
        data: {
          title: input.title ?? column.title,
          order: input.order,
        },
      });
    });

    return prisma.column.findUniqueOrThrow({ where: { id: columnId } });
  }

  return prisma.column.update({
    where: { id: columnId },
    data: {
      title: input.title ?? column.title,
    },
  });
}

export async function deleteColumn(columnId: string, userId: string) {
  const column = await getColumnForMember(columnId, userId);

  const columnCount = await prisma.column.count({
    where: { boardId: column.boardId },
  });

  if (columnCount <= 1) {
    throw new AppError("Cannot delete the last column", 400);
  }

  const fallbackColumn = await prisma.column.findFirst({
    where: {
      boardId: column.boardId,
      id: { not: columnId },
    },
    orderBy: { order: "asc" },
  });

  if (!fallbackColumn) {
    throw new AppError("Cannot delete column", 400);
  }

  await prisma.$transaction(async (tx) => {
    const tasks = await tx.task.findMany({
      where: { columnId },
      orderBy: { order: "asc" },
    });

    const baseOrder = await tx.task.count({
      where: { columnId: fallbackColumn.id },
    });

    for (let index = 0; index < tasks.length; index += 1) {
      await tx.task.update({
        where: { id: tasks[index].id },
        data: {
          columnId: fallbackColumn.id,
          order: baseOrder + index,
        },
      });
    }

    await tx.column.delete({ where: { id: columnId } });

    const remaining = await tx.column.findMany({
      where: { boardId: column.boardId },
      orderBy: { order: "asc" },
    });

    for (let index = 0; index < remaining.length; index += 1) {
      await tx.column.update({
        where: { id: remaining[index].id },
        data: { order: index },
      });
    }
  });
}
