"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

// In this Next.js version the recovery prop is `retry` (not `reset`).
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="relative">
      <ThemeToggle className="fixed right-4 top-4" />
      <StateMessage title="Something went wrong" description="We couldn't load this page. Try again, or go back to the start.">
        <Button onClick={() => retry()}>Try again</Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Back to booking</Link>
      </StateMessage>
    </main>
  );
}
