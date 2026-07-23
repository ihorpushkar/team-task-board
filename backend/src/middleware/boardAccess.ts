import type { NextFunction, Request, RequestHandler, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import type { BoardRequest } from "../types/board.js";
import { MemberRole } from "@prisma/client";
import { getRouteParam } from "../utils/routeParams.js";
import { resolveBoardId } from "../services/boardLookup.js";

export const loadBoardAccess: RequestHandler = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const authReq = req as AuthenticatedRequest;
    const idOrSlug = getRouteParam(req.params.id);

    if (!idOrSlug) {
      throw new AppError("Board id is required", 400);
    }

    const boardId = await resolveBoardId(prisma, idOrSlug);

    if (!boardId) {
      throw new AppError("Board not found", 404);
    }

    const member = await prisma.member.findUnique({
      where: {
        boardId_userId: {
          boardId,
          userId: authReq.userId,
        },
      },
    });

    if (!member) {
      throw new AppError("Board not found", 404);
    }

    const boardReq = req as BoardRequest;
    boardReq.boardId = boardId;
    boardReq.memberRole = member.role;
    next();
  }
);

export const requireOwner: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const boardReq = req as BoardRequest;

  if (boardReq.memberRole !== MemberRole.OWNER) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  next();
};
