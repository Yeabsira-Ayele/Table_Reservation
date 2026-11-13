import { BookingForm } from "@/components/booking/BookingForm";

export default function BookPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8">
      <div className="mb-6 mt-2">
        <h1 className="font-serif text-3xl font-semibold">Reserve your table</h1>
        <p className="mt-1.5 text-muted-foreground">
          Choose who you&apos;re booking for and when to see available tables and seats. No account needed.
        </p>
      </div>
      <BookingForm />
    </div>
  );
}