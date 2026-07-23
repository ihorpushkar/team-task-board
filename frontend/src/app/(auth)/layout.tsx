"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/boards");
    }
  }, [status, router]);

  if (status === "idle" || status === "loading") {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center px-4 py-16">
        <div className="surface-card w-full max-w-sm p-6 text-center">
          <div className="skeleton mx-auto h-8 w-8 rounded-full" />
          <p className="mt-4 text-sm text-[var(--text-muted)]">Preparing sign in...</p>
        </div>
      </div>
    );
  }

  if (status === "authenticated") {
    return null;
  }

  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-4 py-10 sm:py-16">
      {children}
    </div>
  );
}
