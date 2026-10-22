import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { fmtDate, rangeLabel } from "@/lib/threeLib/time";

export const metadata: Metadata = { title: "Booking confirmed" };

type Params = Promise<{ [key: string]: string | string[] | undefined }>;

// Reading searchParams is request-time data, so it sits behind <Suspense>.
export default function ConfirmationPage({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense fallback={<Skeleton className="mt-6 h-80" />}>
      <Details searchParams={searchParams} />
    </Suspense>
  );
}

async function Details({ searchParams }: { searchParams: Params }) {
  const p = await searchParams;
  const get = (k: string) => (typeof p[k] === "string" ? (p[k] as string).slice(0, 40) : "");
  const [ref, date, from, to, table] = [get("ref"), get("date"), get("from"), get("to"), get("table")];

  if (!ref || !date || !from || !to || !table) {
    return (
      <Card className="mt-6">
        <StateMessage title="No booking to show" description="Make a reservation and your confirmation will appear here.">
          <Link href="/" className={buttonVariants()}>Book a table</Link>
        </StateMessage>
      </Card>
    );
  }

  return (
    <Card className="mt-6 px-6 py-10 text-center">
      <div aria-hidden className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-success text-2xl text-on-status">✓</div>
      <h1 className="font-serif text-2xl font-semibold">You&apos;re booked!</h1>
      <p className="mt-1 text-muted-foreground">Keep your reference handy when you arrive.</p>
      <dl className="mx-auto my-6 grid max-w-xs grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-left">
        <dt className="text-muted-foreground">Reference</dt><dd className="font-medium">#{ref}</dd>
        <dt className="text-muted-foreground">Date</dt><dd>{fmtDate(date)}</dd>
        <dt className="text-muted-foreground">Time</dt><dd>{rangeLabel(from, to)}</dd>
        <dt className="text-muted-foreground">Table</dt><dd>{table}</dd>
      </dl>
      <Link href="/" className={buttonVariants({ size: "lg", full: true })}>Book another table</Link>
    </Card>
  );
}
