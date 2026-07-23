import type { Request } from "express";

export type AuthenticatedRequest = Request & {
  userId: string;
};

export type PublicUser = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};
