import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import {
  deleteColumn,
  updateColumn,
} from "../services/columnService.js";
import { createTaskInColumn } from "../services/taskService.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { getRouteParam } from "../utils/routeParams.js";

const router = Router();

const updateColumnSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
  order: z.number().int().min(0).optional(),
});

const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).nullable().optional(),
  assigneeId: z.string().min(1).nullable().optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

router.use(requireAuth);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const authReq = req as AuthenticatedRequest;
    const columnId = getRouteParam(req.params.id);

    if (!columnId) {
      res.status(400).json({ error: "Column id is required" });
      return;
    }

    const body = updateColumnSchema.parse(req.body);
    const column = await updateColumn(columnId, authReq.userId, body);
    res.json({ column });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const authReq = req as AuthenticatedRequest;
    const columnId = getRouteParam(req.params.id);

    if (!columnId) {
      res.status(400).json({ error: "Column id is required" });
      return;
    }

    await deleteColumn(columnId, authReq.userId);
    res.status(204).send();
  })
);

router.post(
  "/:id/tasks",
  asyncHandler(async (req, res) => {
    const authReq = req as AuthenticatedRequest;
    const columnId = getRouteParam(req.params.id);

    if (!columnId) {
      res.status(400).json({ error: "Column id is required" });
      return;
    }

    const body = createTaskSchema.parse(req.body);
    const task = await createTaskInColumn(columnId, authReq.userId, body);
    res.status(201).json({ task });
  })
);

export default router;
