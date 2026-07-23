"use client";

import { useEffect, useState } from "react";

type HealthStatus = "loading" | "ok" | "error";

export default function Home() {
  const [status, setStatus] = useState<HealthStatus>("loading");

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

    fetch(`${apiUrl}/health`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Health check failed");
        }
        return res.json();
      })
      .then((data: { status?: string }) => {
        setStatus(data.status === "ok" ? "ok" : "error");
      })
      .catch(() => {
        setStatus("error");
      });
  }, []);

  return (
    <main className="flex min-h-full flex-1 flex-col items-center justify-center bg-zinc-50 px-6">
      <div className="w-full max-w-md text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
          Team Task Board
        </h1>
        <p className="mt-3 text-zinc-600">Kanban scaffolding is ready</p>
        <p className="mt-8 text-sm text-zinc-500">
          Backend health:{" "}
          <span
            className={
              status === "ok"
                ? "font-medium text-emerald-600"
                : status === "error"
                  ? "font-medium text-red-600"
                  : "font-medium text-zinc-400"
            }
          >
            {status === "loading" ? "checking..." : status}
          </span>
        </p>
      </div>
    </main>
  );
}
