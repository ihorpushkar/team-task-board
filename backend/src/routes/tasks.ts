import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import {
  deleteTaskById,
  moveTaskById,
  updateTaskById,
} from "../services/taskService.js";
import type { AuthenticatedRequest } from "../types/auth.js";
import { getRouteParam } from "../utils/routeParams.js";

const router = Router();

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  assigneeId: z.string().min(1).nullable().optional(),
  dueDate: z.coerce.date().nullable().optional(),
});

const moveTaskSchema = z.object({
  columnId: z.string().min(1),
  order: z.number().int().min(0),
});

router.use(requireAuth);

router.patch(
  "/:id/move",
  asyncHandler(async (req, res) => {
    const authReq = req as AuthenticatedRequest;
    const taskId = getRouteParam(req.params.id);

    if (!taskId) {
      res.status(400).json({ error: "Task id is required" });
      return;
    }

    const body = moveTaskSchema.parse(req.body);
    const task = await moveTaskById(
      taskId,
      authReq.userId,
      body.columnId,
      body.order
    );
    res.json({ task });
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const authReq = req as AuthenticatedRequest;
    const taskId = getRouteParam(req.params.id);

    if (!taskId) {
      res.status(400).json({ error: "Task id is required" });
      return;
    }

    const body = updateTaskSchema.parse(req.body);
    const task = await updateTaskById(taskId, authReq.userId, body);
    res.json({ task });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const authReq = req as AuthenticatedRequest;
    const taskId = getRouteParam(req.params.id);

    if (!taskId) {
      res.status(400).json({ error: "Task id is required" });
      return;
    }

    await deleteTaskById(taskId, authReq.userId);
    res.status(204).send();
  })
);

export default router;
