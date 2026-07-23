import type { NextFunction, Request, RequestHandler, Response } from "express";
import { verifyAccessToken } from "../services/authService.js";
import type { AuthenticatedRequest } from "../types/auth.js";

export const requireAuth: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const token = header.slice("Bearer ".length).trim();

  try {
    (req as AuthenticatedRequest).userId = verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
};
