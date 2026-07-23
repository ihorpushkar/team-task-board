"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export function AppHeader() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <header className="header-bar">
      <div className="app-container flex h-14 items-center justify-between sm:h-16">
        <Link
          href="/boards"
          className="text-sm font-semibold tracking-tight text-[var(--text)] sm:text-base"
        >
          Team Task Board
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden max-w-[140px] truncate text-sm text-[var(--text-muted)] sm:inline">
            {user?.name}
          </span>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="btn btn-secondary px-3 py-2"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
