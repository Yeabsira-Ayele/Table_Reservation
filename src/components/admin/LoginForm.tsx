"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { api, ApiError, humanizeApiError } from "@/lib/api";
import { homePathForRole, type AuthUser } from "@/lib/authApi";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // After too many attempts the server answers 429. Lock the button until it says to retry.
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (!lockedUntil) return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= lockedUntil) {
        setLockedUntil(null);
        setError("");
      }
    }, 1000);
    return () => clearInterval(id);
  }, [lockedUntil]);

  const secondsLeft = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;
  const clock = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  async function onSubmit(e: React.FormEvent) {
  e.preventDefault();
  setError("");
  setBusy(true);
  try {
    const res = await api<{ admin?: AuthUser }>("/auth/sign-in", { method: "POST", body: JSON.stringify({ email, password }) });
    setPassword("");
    router.push(homePathForRole(res?.admin?.role));
  } catch (err) {
    if (err instanceof ApiError && err.status === 429) {
      const start = Date.now();
      setNow(start);
      setLockedUntil(start + (err.retryAfter ?? 600) * 1000); // server limit is 5 per 10 minutes
      setError("Too many sign-in attempts. Please wait before trying again.");
    } else {
      setError(err instanceof ApiError && err.status === 401
        ? "Wrong email or password"
        : humanizeApiError(err));
    }
  } finally {
    setBusy(false);
  }
}

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Email" htmlFor="email">
        <Input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="submit" size="lg" full loading={busy} disabled={secondsLeft > 0}>
        {busy ? "Signing in…" : secondsLeft > 0 ? `Try again in ${clock}` : "Sign in"}
      </Button>
    </form>
  );
}
