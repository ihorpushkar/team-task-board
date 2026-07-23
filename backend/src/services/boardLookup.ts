import type { PrismaClient } from "@prisma/client";
import { slugifyTitle } from "../lib/slug.js";

export async function allocateUniqueBoardSlug(
  db: Pick<PrismaClient, "board">,
  title: string,
  excludeBoardId?: string
) {
  const base = slugifyTitle(title);
  let candidate = base;
  let suffix = 1;

  while (true) {
    const existing = await db.board.findFirst({
      where: {
        slug: candidate,
        ...(excludeBoardId ? { NOT: { id: excludeBoardId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) {
      return candidate;
    }

    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
}

export async function resolveBoardId(
  db: Pick<PrismaClient, "board">,
  idOrSlug: string
) {
  const byId = await db.board.findUnique({
    where: { id: idOrSlug },
    select: { id: true },
  });

  if (byId) {
    return byId.id;
  }

  const bySlug = await db.board.findUnique({
    where: { slug: idOrSlug },
    select: { id: true },
  });

  return bySlug?.id ?? null;
}
