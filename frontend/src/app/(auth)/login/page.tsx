"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

const showDemoLogin = process.env.NEXT_PUBLIC_SHOW_DEMO === "true";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const clearError = useAuthStore((state) => state.clearError);
  const storeError = useAuthStore((state) => state.error);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    clearError();
    setSubmitting(true);

    try {
      await login(email, password);
      router.replace("/boards");
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
      } else if (storeError) {
        setError(storeError);
      } else {
        setError("Login failed");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="surface-card w-full max-w-md p-7 sm:p-8">
      <p className="chip chip-neutral w-fit">Welcome back</p>
      <h1 className="page-title mt-3">Sign in</h1>
      <p className="page-subtitle">Access your team boards and tasks.</p>

      {showDemoLogin ? (
        <div className="demo-panel">
          <p>
            Demo after seed: <strong>demo@team.local</strong> /{" "}
            <strong>demo1234_qw</strong>
          </p>
          <button
            type="button"
            className="btn btn-secondary mt-3 w-full"
            onClick={() => {
              setEmail("demo@team.local");
              setPassword("demo1234_qw");
            }}
          >
            Fill demo login
          </button>
        </div>
      ) : null}

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="input"
          />
        </div>

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="input"
          />
        </div>

        {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}

        <button type="submit" disabled={submitting} className="btn btn-primary w-full">
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
        No account?{" "}
        <Link href="/register" className="link-accent">
          Create one
        </Link>
      </p>
    </div>
  );
}
