import { create } from "zustand";
import {
  loginRequest,
  logoutRequest,
  meRequest,
  registerRequest,
} from "@/lib/api";
import {
  clearStoredSession,
  loadStoredSession,
  saveStoredSession,
  type AuthSession,
  type PublicUser,
} from "@/lib/authStorage";

type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";

type AuthState = {
  user: PublicUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  status: AuthStatus;
  error: string | null;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
};

function applySession(
  set: (state: Partial<AuthState>) => void,
  session: AuthSession
) {
  saveStoredSession(session);
  set({
    user: session.user,
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    status: "authenticated",
    error: null,
  });
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  status: "idle",
  error: null,

  hydrate: async () => {
    const stored = loadStoredSession();

    if (!stored) {
      set({ status: "unauthenticated" });
      return;
    }

    set({
      user: stored.user,
      accessToken: stored.accessToken,
      refreshToken: stored.refreshToken,
      status: "loading",
    });

    try {
      const data = await meRequest();
      const stored = loadStoredSession();

      if (stored) {
        saveStoredSession({
          ...stored,
          user: data.user,
        });
      }

      set({
        user: data.user,
        status: "authenticated",
        error: null,
      });
    } catch {
      clearStoredSession();
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        status: "unauthenticated",
      });
    }
  },

  login: async (email, password) => {
    set({ status: "loading", error: null });

    try {
      const session = await loginRequest(email, password);
      applySession(set, session);
    } catch (error) {
      set({
        status: "unauthenticated",
        error: error instanceof Error ? error.message : "Login failed",
      });
      throw error;
    }
  },

  register: async (email, password, name) => {
    set({ status: "loading", error: null });

    try {
      const session = await registerRequest(email, password, name);
      applySession(set, session);
    } catch (error) {
      set({
        status: "unauthenticated",
        error: error instanceof Error ? error.message : "Registration failed",
      });
      throw error;
    }
  },

  logout: async () => {
    try {
      await logoutRequest();
    } finally {
      clearStoredSession();
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        status: "unauthenticated",
        error: null,
      });
    }
  },

  clearError: () => {
    if (get().error) {
      set({ error: null });
    }
  },
}));
