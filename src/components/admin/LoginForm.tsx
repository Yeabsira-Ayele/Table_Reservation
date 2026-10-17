"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { api, ApiError } from "@/lib/api"

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
  e.preventDefault();
  setError("");
  setBusy(true);
  try {
    await api("/auth/sign-in", { method: "POST", body: JSON.stringify({ email, password }) });
    setPassword("");
    router.push("/admin");
  } catch (err) {
    setError(
      err instanceof ApiError && err.status === 401
        ? "Wrong email or password"
        : err instanceof Error ? err.message : "Could not sign in. Try again.",
    );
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
      <Button type="submit" size="lg" full disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
