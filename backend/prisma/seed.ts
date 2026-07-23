import { MemberRole, PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import "dotenv/config";
import { allocateUniqueBoardSlug } from "../src/services/boardLookup.js";

const prisma = new PrismaClient();

const DEMO_DOMAIN = "@team.local";
const DEMO_PASSWORD = "demo1234_qw";

const USERS = [
  { email: `demo${DEMO_DOMAIN}`, name: "Demo Owner" },
  { email: `alex${DEMO_DOMAIN}`, name: "Alex Rivera" },
  { email: `sam${DEMO_DOMAIN}`, name: "Sam Chen" },
] as const;

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(12, 0, 0, 0);
  return date;
}

async function main() {
  await prisma.user.deleteMany({
    where: { email: { endsWith: DEMO_DOMAIN } },
  });

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const [owner, alex, sam] = await Promise.all(
    USERS.map((user) =>
      prisma.user.create({
        data: {
          email: user.email,
          name: user.name,
          passwordHash,
        },
      })
    )
  );

  const launchBoard = await prisma.$transaction(async (tx) => {
    const launchSlug = await allocateUniqueBoardSlug(tx, "Product Launch");
    const board = await tx.board.create({
      data: {
        title: "Product Launch",
        slug: launchSlug,
        ownerId: owner.id,
      },
    });

    await tx.member.createMany({
      data: [
        { boardId: board.id, userId: owner.id, role: MemberRole.OWNER },
        { boardId: board.id, userId: alex.id, role: MemberRole.MEMBER },
        { boardId: board.id, userId: sam.id, role: MemberRole.MEMBER },
      ],
    });

    const columns = await Promise.all(
      [
        { title: "Todo", order: 0 },
        { title: "In Progress", order: 1 },
        { title: "Done", order: 2 },
      ].map((column) =>
        tx.column.create({
          data: {
            boardId: board.id,
            title: column.title,
            order: column.order,
          },
        })
      )
    );

    const [todo, inProgress, done] = columns;

    await tx.task.createMany({
      data: [
        {
          boardId: board.id,
          columnId: todo.id,
          title: "Write release notes",
          description: "Summarize features for v1.0 announcement.",
          assigneeId: alex.id,
          dueDate: daysFromNow(5),
          order: 0,
        },
        {
          boardId: board.id,
          columnId: todo.id,
          title: "QA smoke test checklist",
          description: null,
          assigneeId: null,
          dueDate: daysFromNow(3),
          order: 1,
        },
        {
          boardId: board.id,
          columnId: todo.id,
          title: "Update landing page copy",
          assigneeId: sam.id,
          dueDate: daysFromNow(-2),
          order: 2,
        },
        {
          boardId: board.id,
          columnId: inProgress.id,
          title: "Implement assignee filter",
          description: "Board detail filter by member or unassigned.",
          assigneeId: owner.id,
          dueDate: daysFromNow(1),
          order: 0,
        },
        {
          boardId: board.id,
          columnId: inProgress.id,
          title: "Drag and drop polish",
          assigneeId: alex.id,
          dueDate: daysFromNow(2),
          order: 1,
        },
        {
          boardId: board.id,
          columnId: done.id,
          title: "JWT auth flow",
          description: "Register, login, refresh tokens.",
          assigneeId: owner.id,
          dueDate: daysFromNow(-5),
          order: 0,
        },
        {
          boardId: board.id,
          columnId: done.id,
          title: "Prisma schema & migrations",
          assigneeId: sam.id,
          dueDate: daysFromNow(-7),
          order: 1,
        },
      ],
    });

    return board;
  });

  await prisma.$transaction(async (tx) => {
    const designSlug = await allocateUniqueBoardSlug(tx, "Design System");
    const board = await tx.board.create({
      data: {
        title: "Design System",
        slug: designSlug,
        ownerId: alex.id,
      },
    });

    await tx.member.createMany({
      data: [
        { boardId: board.id, userId: alex.id, role: MemberRole.OWNER },
        { boardId: board.id, userId: owner.id, role: MemberRole.MEMBER },
      ],
    });

    const columns = await Promise.all(
      [
        { title: "Todo", order: 0 },
        { title: "In Progress", order: 1 },
        { title: "Done", order: 2 },
      ].map((column) =>
        tx.column.create({
          data: {
            boardId: board.id,
            title: column.title,
            order: column.order,
          },
        })
      )
    );

    const [todo, inProgress, done] = columns;

    await tx.task.createMany({
      data: [
        {
          boardId: board.id,
          columnId: todo.id,
          title: "Dark theme tokens",
          assigneeId: owner.id,
          dueDate: daysFromNow(4),
          order: 0,
        },
        {
          boardId: board.id,
          columnId: inProgress.id,
          title: "Mobile kanban layout",
          assigneeId: alex.id,
          dueDate: daysFromNow(6),
          order: 0,
        },
        {
          boardId: board.id,
          columnId: done.id,
          title: "Task card component",
          assigneeId: alex.id,
          dueDate: daysFromNow(-1),
          order: 0,
        },
      ],
    });
  });

  console.log("Demo data ready.");
  console.log(`Login: ${owner.email} / ${DEMO_PASSWORD}`);
  console.log(`Boards: "${launchBoard.title}" (+ Design System for alex)`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
