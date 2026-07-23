import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  assertAssigneeIsMember,
  getColumnForMember,
  getTaskForMember,
} from "./boardAccessService.js";
import { formatTask } from "./taskFormat.js";

export async function createTaskInColumn(
  columnId: string,
  userId: string,
  input: {
    title: string;
    description?: string | null;
    assigneeId?: string | null;
    dueDate?: Date | null;
  }
) {
  const column = await getColumnForMember(columnId, userId);
  await assertAssigneeIsMember(column.boardId, input.assigneeId);

  const lastTask = await prisma.task.findFirst({
    where: { columnId },
    orderBy: { order: "desc" },
  });

  const order = lastTask ? lastTask.order + 1 : 0;

  const task = await prisma.task.create({
    data: {
      columnId,
      boardId: column.boardId,
      title: input.title,
      description: input.description ?? null,
      assigneeId: input.assigneeId ?? null,
      dueDate: input.dueDate ?? null,
      order,
    },
    include: {
      assignee: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return formatTask(task);
}

export async function updateTaskById(
  taskId: string,
  userId: string,
  input: {
    title?: string;
    description?: string | null;
    assigneeId?: string | null;
    dueDate?: Date | null;
  }
) {
  const existing = await getTaskForMember(taskId, userId);

  if (input.assigneeId !== undefined) {
    await assertAssigneeIsMember(existing.boardId, input.assigneeId);
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: {
      title: input.title ?? existing.title,
      description:
        input.description !== undefined
          ? input.description
          : existing.description,
      assigneeId:
        input.assigneeId !== undefined ? input.assigneeId : existing.assigneeId,
      dueDate: input.dueDate !== undefined ? input.dueDate : existing.dueDate,
    },
    include: {
      assignee: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return formatTask(task);
}

export async function moveTaskById(
  taskId: string,
  userId: string,
  columnId: string,
  order: number
) {
  const task = await getTaskForMember(taskId, userId);
  const targetColumn = await prisma.column.findUnique({
    where: { id: columnId },
  });

  if (!targetColumn || targetColumn.boardId !== task.boardId) {
    throw new AppError("Column not found", 404);
  }

  if (order < 0) {
    throw new AppError("Order must be zero or greater", 400);
  }

  await prisma.$transaction(async (tx) => {
    if (task.columnId === columnId) {
      if (order > task.order) {
        await tx.task.updateMany({
          where: {
            columnId,
            order: { gt: task.order, lte: order },
          },
          data: { order: { decrement: 1 } },
        });
      } else if (order < task.order) {
        await tx.task.updateMany({
          where: {
            columnId,
            order: { gte: order, lt: task.order },
          },
          data: { order: { increment: 1 } },
        });
      }
    } else {
      await tx.task.updateMany({
        where: {
          columnId: task.columnId,
          order: { gt: task.order },
        },
        data: { order: { decrement: 1 } },
      });

      await tx.task.updateMany({
        where: {
          columnId,
          order: { gte: order },
        },
        data: { order: { increment: 1 } },
      });
    }

    await tx.task.update({
      where: { id: taskId },
      data: {
        columnId,
        order,
      },
    });
  });

  const updated = await prisma.task.findUniqueOrThrow({
    where: { id: taskId },
    include: {
      assignee: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return formatTask(updated);
}

export async function deleteTaskById(taskId: string, userId: string) {
  const task = await getTaskForMember(taskId, userId);

  await prisma.$transaction(async (tx) => {
    await tx.task.delete({ where: { id: taskId } });

    await tx.task.updateMany({
      where: {
        columnId: task.columnId,
        order: { gt: task.order },
      },
      data: { order: { decrement: 1 } },
    });
  });
}
