import { Suspense } from "react";
import { connection } from "next/server";
import { BookingForm } from "@/components/booking/BookingForm";
import { Skeleton } from "@/components/ui/skeleton";
import { addDays, todayInRestaurant } from "@/lib/threeLib/time";

async function Booking() {
  await connection(); // today's date is only known when a visitor arrives
  const today = todayInRestaurant();
  return <BookingForm minDate={today} initialDate={addDays(today, 1)} />;
}

export default function BookPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-8">
      <div className="mb-6 mt-2">
        <h1 className="font-serif text-3xl font-semibold">Reserve your table</h1>
        <p className="mt-1.5 text-muted-foreground">
          Choose your time, then see which tables are free. No account needed.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Booking />
      </Suspense>
    </div>
  );
}