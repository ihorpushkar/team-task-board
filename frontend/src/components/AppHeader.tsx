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
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/boards" className="text-sm font-semibold text-zinc-900">
          Team Task Board
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-600">{user?.name}</span>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 transition hover:bg-zinc-50"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
