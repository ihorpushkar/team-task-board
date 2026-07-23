import { MemberRole } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../middleware/errorHandler.js";
import type { MemberUserPreview } from "../types/board.js";
import { allocateUniqueBoardSlug } from "./boardLookup.js";
import {
  assertBoardMember,
  assertBoardOwner,
} from "./boardAccessService.js";
import { buildTaskWhere, formatTask, type TaskFilter } from "./taskFormat.js";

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
          slug: true,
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
    slug: membership.board.slug,
    role: membership.role,
    createdAt: membership.board.createdAt,
  }));
}

export async function createBoard(userId: string, title: string) {
  const slug = await allocateUniqueBoardSlug(prisma, title);

  const board = await prisma.$transaction(async (tx) => {
    const created = await tx.board.create({
      data: {
        title,
        slug,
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

export async function getBoardDetails(
  boardId: string,
  userId: string,
  filter?: TaskFilter
) {
  const member = await assertBoardMember(boardId, userId);

  const taskWhere = buildTaskWhere(filter);

  const board = await prisma.board.findUnique({
    where: { id: boardId },
    include: {
      columns: {
        orderBy: { order: "asc" },
      },
      tasks: {
        where: taskWhere,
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
      slug: board.slug,
      ownerId: board.ownerId,
      createdAt: board.createdAt,
      role: member.role,
    },
    columns: board.columns,
    tasks: board.tasks.map((task) => formatTask(task)),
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
  await assertBoardOwner(boardId, userId);

  const slug = await allocateUniqueBoardSlug(prisma, title, boardId);

  await prisma.board.update({
    where: { id: boardId },
    data: { title, slug },
  });

  return getBoardDetails(boardId, userId);
}

export async function deleteBoard(boardId: string, userId: string) {
  await assertBoardOwner(boardId, userId);
  await prisma.board.delete({ where: { id: boardId } });
}

export async function listBoardMembers(boardId: string, userId: string) {
  await assertBoardMember(boardId, userId);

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
  await assertBoardOwner(boardId, ownerUserId);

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
  await assertBoardOwner(boardId, ownerUserId);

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
