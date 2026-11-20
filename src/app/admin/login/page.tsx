import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export const metadata: Metadata = { title: "Admin sign in" };

export default function AdminLoginPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center px-4 py-10">
      <ThemeToggle className="fixed right-4 top-4" />
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h1 className="font-serif text-2xl font-semibold">Admin sign in</h1>
        <p className="mb-6 mt-1.5 text-muted-foreground">Manage restaurant operations.</p>
        <LoginForm />
        <p className="mt-5 text-center text-sm">
          <Link href="/" className="text-muted-foreground underline-offset-4 hover:underline">Back to booking</Link>
        </p>
      </div>
    </main>
  );
}
