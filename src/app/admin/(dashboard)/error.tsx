"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { StateMessage } from "@/components/ui/state-message";

export default function DashboardError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <StateMessage title="We couldn't load this page" description="Check your connection and try again.">
      <Button onClick={() => retry()}>Try again</Button>
      <Link href="/admin" className={buttonVariants({ variant: "outline" })}>Back to overview</Link>
    </StateMessage>
  );
}
