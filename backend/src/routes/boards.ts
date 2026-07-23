import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import {
  loadBoardAccess,
  requireOwner,
} from "../middleware/boardAccess.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import {
  createBoard,
  deleteBoard,
  getBoardDetails,
  inviteMemberByEmail,
  listBoardMembers,
  listBoardsForUser,
  removeBoardMember,
  updateBoardTitle,
} from "../services/boardService.js";
import { createColumn } from "../services/columnService.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import type { BoardRequest } from "../types/board.js";
import { getRouteParam } from "../utils/routeParams.js";

const router = Router();

const createBoardSchema = z.object({
  title: z.string().trim().min(1).max(200),
});

const updateBoardSchema = z.object({
  title: z.string().trim().min(1).max(200),
});

const inviteMemberSchema = z.object({
  email: z.string().email(),
});

const createColumnSchema = z.object({
  title: z.string().trim().min(1).max(100),
});

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const authReq = req as AuthenticatedRequest;
    const boards = await listBoardsForUser(authReq.userId);
    res.json({ boards });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const authReq = req as AuthenticatedRequest;
    const body = createBoardSchema.parse(req.body);
    const board = await createBoard(authReq.userId, body.title);
    res.status(201).json(board);
  })
);

router.get(
  "/:id",
  loadBoardAccess,
  asyncHandler(async (req, res) => {
    const boardReq = req as BoardRequest;
    const assigneeId = getRouteParam(
      req.query.assigneeId as string | string[] | undefined
    );
    const filter = assigneeId ? { assigneeId } : undefined;
    const board = await getBoardDetails(
      boardReq.boardId,
      boardReq.userId,
      filter
    );
    res.json(board);
  })
);

router.post(
  "/:id/columns",
  loadBoardAccess,
  asyncHandler(async (req, res) => {
    const boardReq = req as BoardRequest;
    const body = createColumnSchema.parse(req.body);
    const column = await createColumn(
      boardReq.boardId,
      boardReq.userId,
      body.title
    );
    res.status(201).json({ column });
  })
);

router.patch(
  "/:id",
  loadBoardAccess,
  requireOwner,
  asyncHandler(async (req, res) => {
    const boardReq = req as BoardRequest;
    const body = updateBoardSchema.parse(req.body);
    const board = await updateBoardTitle(
      boardReq.boardId,
      boardReq.userId,
      body.title
    );
    res.json(board);
  })
);

router.delete(
  "/:id",
  loadBoardAccess,
  requireOwner,
  asyncHandler(async (req, res) => {
    const boardReq = req as BoardRequest;
    await deleteBoard(boardReq.boardId, boardReq.userId);
    res.status(204).send();
  })
);

router.get(
  "/:id/members",
  loadBoardAccess,
  asyncHandler(async (req, res) => {
    const boardReq = req as BoardRequest;
    const members = await listBoardMembers(boardReq.boardId, boardReq.userId);
    res.json({ members });
  })
);

router.post(
  "/:id/members",
  loadBoardAccess,
  requireOwner,
  asyncHandler(async (req, res) => {
    const boardReq = req as BoardRequest;
    const body = inviteMemberSchema.parse(req.body);
    const member = await inviteMemberByEmail(
      boardReq.boardId,
      boardReq.userId,
      body.email
    );
    res.status(201).json({ member });
  })
);

router.delete(
  "/:id/members/:userId",
  loadBoardAccess,
  requireOwner,
  asyncHandler(async (req, res) => {
    const boardReq = req as BoardRequest;
    const targetUserId = getRouteParam(req.params.userId);

    if (!targetUserId) {
      res.status(400).json({ error: "User id is required" });
      return;
    }

    await removeBoardMember(
      boardReq.boardId,
      boardReq.userId,
      targetUserId
    );
    res.status(204).send();
  })
);

export default router;
