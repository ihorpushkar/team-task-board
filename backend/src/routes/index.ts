import { Router } from "express";
import authRouter from "./auth.js";
import boardsRouter from "./boards.js";
import columnsRouter from "./columns.js";
import tasksRouter from "./tasks.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ message: "Team Task Board API" });
});

router.use("/auth", authRouter);
router.use("/boards", boardsRouter);
router.use("/columns", columnsRouter);
router.use("/tasks", tasksRouter);

export default router;
