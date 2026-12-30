"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen sunglow" />}>
      <AdminLogin />
    </Suspense>
  );
}

function AdminLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const from = params.get("from") || "/admin";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error === "ADMIN_PASSWORD not configured"
          ? "Server is missing ADMIN_PASSWORD env var."
          : "Wrong password.");
        return;
      }
      router.replace(from);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen sunglow grid place-items-center px-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-brand-300/40 bg-surface/80 backdrop-blur p-8 shadow-[0_20px_60px_-30px_var(--glow)]"
      >
        <h1 className="text-2xl font-bold text-ink">Admin</h1>
        <p className="mt-1 text-sm text-ink-soft">Sign in to edit site content.</p>

        <label className="block mt-6 text-xs font-medium text-ink-soft">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
          className="mt-1 w-full rounded-lg border border-brand-300/50 bg-surface px-3 py-2 text-sm focus:outline-none focus:border-brand-500"
        />

        {error && <div className="mt-3 text-sm text-red-600 dark:text-red-300">{error}</div>}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-on-brand text-sm font-semibold py-2.5 transition"
        >
          {busy ? "..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
