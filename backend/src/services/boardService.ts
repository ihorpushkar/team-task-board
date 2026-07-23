import { MemberRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/errorHandler.js";
import type { MemberUserPreview } from "../types/board.js";

const DEFAULT_COLUMNS = [
  { title: "Todo", order: 0 },
  { title: "In Progress", order: 1 },
  { title: "Done", order: 2 },
];

function toMemberUser(user: {
  id: string;
  email: string;
  name: string;
}): MemberUserPreview {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
  };
}

export async function listBoardsForUser(userId: string) {
  const memberships = await prisma.member.findMany({
    where: { userId },
    include: {
      board: {
        select: {
          id: true,
          title: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      board: {
        createdAt: "desc",
      },
    },
  });

  return memberships.map((membership) => ({
    id: membership.board.id,
    title: membership.board.title,
    role: membership.role,
    createdAt: membership.board.createdAt,
  }));
}

export async function createBoard(userId: string, title: string) {
  const board = await prisma.$transaction(async (tx) => {
    const created = await tx.board.create({
      data: {
        title,
        ownerId: userId,
      },
    });

    await tx.member.create({
      data: {
        boardId: created.id,
        userId,
        role: MemberRole.OWNER,
      },
    });

    await tx.column.createMany({
      data: DEFAULT_COLUMNS.map((column) => ({
        boardId: created.id,
        title: column.title,
        order: column.order,
      })),
    });

    return created;
  });

  return getBoardDetails(board.id, userId);
}

export async function getBoardDetails(boardId: string, userId: string) {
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

  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: {
      columns: {
        orderBy: { order: "asc" },
      },
      tasks: {
        orderBy: [{ columnId: "asc" }, { order: "asc" }],
        include: {
          assignee: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        },
      },
      members: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
            },
          },
        },
        orderBy: { role: "asc" },
      },
    },
  });

  if (!board) {
    throw new AppError("Board not found", 404);
  }

  return {
    board: {
      id: board.id,
      title: board.title,
      ownerId: board.ownerId,
      createdAt: board.createdAt,
      role: member.role,
    },
    columns: board.columns,
    tasks: board.tasks.map((task) => ({
      id: task.id,
      columnId: task.columnId,
      boardId: task.boardId,
      title: task.title,
      description: task.description,
      assigneeId: task.assigneeId,
      dueDate: task.dueDate,
      order: task.order,
      assignee: task.assignee ? toMemberUser(task.assignee) : null,
    })),
    members: board.members.map((entry) => ({
      id: entry.id,
      boardId: entry.boardId,
      userId: entry.userId,
      role: entry.role,
      user: toMemberUser(entry.user),
    })),
  };
}

export async function updateBoardTitle(
  boardId: string,
  userId: string,
  title: string
) {
  await assertOwner(boardId, userId);

  await prisma.board.update({
    where: { id: boardId },
    data: { title },
  });

  return getBoardDetails(boardId, userId);
}

export async function deleteBoard(boardId: string, userId: string) {
  await assertOwner(boardId, userId);
  await prisma.board.delete({ where: { id: boardId } });
}

export async function listBoardMembers(boardId: string, userId: string) {
  await assertMember(boardId, userId);

  const members = await prisma.member.findMany({
    where: { boardId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
    orderBy: { role: "asc" },
  });

  return members.map((entry) => ({
    id: entry.id,
    boardId: entry.boardId,
    userId: entry.userId,
    role: entry.role,
    user: toMemberUser(entry.user),
  }));
}

export async function inviteMemberByEmail(
  boardId: string,
  ownerUserId: string,
  email: string
) {
  await assertOwner(boardId, ownerUserId);

  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new AppError("User with this email is not registered", 404);
  }

  const existing = await prisma.member.findUnique({
    where: {
      boardId_userId: {
        boardId,
        userId: user.id,
      },
    },
  });

  if (existing) {
    throw new AppError("User is already a board member", 409);
  }

  const member = await prisma.member.create({
    data: {
      boardId,
      userId: user.id,
      role: MemberRole.MEMBER,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return {
    id: member.id,
    boardId: member.boardId,
    userId: member.userId,
    role: member.role,
    user: toMemberUser(member.user),
  };
}

export async function removeBoardMember(
  boardId: string,
  ownerUserId: string,
  targetUserId: string
) {
  await assertOwner(boardId, ownerUserId);

  const targetMember = await prisma.member.findUnique({
    where: {
      boardId_userId: {
        boardId,
        userId: targetUserId,
      },
    },
  });

  if (!targetMember) {
    throw new AppError("Member not found", 404);
  }

  if (targetMember.role === MemberRole.OWNER) {
    throw new AppError("Cannot remove board owner", 400);
  }

  await prisma.member.delete({ where: { id: targetMember.id } });
}

async function assertMember(boardId: string, userId: string) {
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

async function assertOwner(boardId: string, userId: string) {
  const member = await assertMember(boardId, userId);

  if (member.role !== MemberRole.OWNER) {
    throw new AppError("Forbidden", 403);
  }

  return member;
}
