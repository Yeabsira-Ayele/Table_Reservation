"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StateMessage } from "@/components/ui/state-message";
import { fmtDate, rangeLabel } from "@/lib/threeLib/time";
import type { Reservation } from "@/types/reservation";

export function ReservationsTable({ reservations }: { reservations: Reservation[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = reservations
    .filter((r) => `${r.first_name} ${r.last_name} ${r.phone_number}`.toLowerCase().includes(q))
    .sort((a, b) => (a.reservation_date + a.start_time).localeCompare(b.reservation_date + b.start_time));

  return (
    <div className="space-y-4">
      <Input
        type="search"
        aria-label="Search reservations"
        placeholder="Search by name or phone"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="sm:max-w-sm"
      />

      {rows.length === 0 ? (
        <Card><StateMessage title="No matching reservations" description="Try a different name or phone number." /></Card>
      ) : (
        <>
          {/* Wide screens: table */}
          <Card className="hidden overflow-x-auto p-0 md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  {["Date", "Time", "Guest", "Phone", "Table", "Notes"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="whitespace-nowrap px-4 py-3">{fmtDate(r.reservation_date)}</td>
                    <td className="whitespace-nowrap px-4 py-3">{rangeLabel(r.start_time, r.end_time)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium">{r.first_name} {r.last_name}</td>
                    <td className="whitespace-nowrap px-4 py-3">{r.phone_number}</td>
                    <td className="whitespace-nowrap px-4 py-3">{r.table_name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.special_requests || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Small screens: cards */}
          <ul className="space-y-3 md:hidden">
            {rows.map((r) => (
              <li key={r.id}>
                <Card className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{r.first_name} {r.last_name}</p>
                      <p className="text-sm text-muted-foreground">{r.phone_number}</p>
                    </div>
                    <Badge>{r.table_name}</Badge>
                  </div>
                  <p className="mt-3 text-sm">{fmtDate(r.reservation_date)} · {rangeLabel(r.start_time, r.end_time)}</p>
                  {r.special_requests && <p className="mt-1 text-sm text-muted-foreground">{r.special_requests}</p>}
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
