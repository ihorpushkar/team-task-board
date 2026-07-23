import type { MemberRole } from "@prisma/client";
import type { AuthenticatedRequest } from "./auth.js";

export type BoardRequest = AuthenticatedRequest & {
  boardId: string;
  memberRole: MemberRole;
};

export type MemberUserPreview = {
  id: string;
  email: string;
  name: string;
};
