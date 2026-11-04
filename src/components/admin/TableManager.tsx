"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import type { ServerDraft } from "@/types/layout";
import type { Table } from "@/types/legacy-table";
import { LayoutEditor } from "./LayoutEditor";

type Props = {
  initialTables: Table[];
  version: string; // version of the published layout
  serverDraft: ServerDraft | null;
  onPublished: (message: string) => void;
  onReload: () => void;
};

export function TableManager({ initialTables, version, serverDraft, onPublished, onReload }: Props) {
  const [tables, setTables] = useState(initialTables);
  const [error, setError] = useState("");

  // Availability is a live switch (it takes effect straight away). It is NOT part of the layout draft.
  async function toggle(t: Table) {
    setError("");
    try {
      const updated = await api<Table>(`/admin/tables/${t.table_id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: t.status === "available" ? "unavailable" : "available" }),
      });
      setTables((list) => list.map((x) => (x.table_id === t.table_id ? { ...x, ...updated } : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update the table.");
    }
  }

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">{error}</p>}

      <Card>
        <CardTitle>Floor plan</CardTitle>
        <LayoutEditor published={tables} version={version} serverDraft={serverDraft} onPublished={onPublished} onReload={onReload} />
      </Card>

      <Card>
        <CardTitle>Availability</CardTitle>
        <p className="mb-2 text-sm text-muted-foreground">Switching a table off stops new bookings straight away. It doesn't change the floor plan.</p>
        {tables.length === 0 ? (
          <p className="py-6 text-center text-muted-foreground">No tables yet.</p>
        ) : (
          <ul>
            {tables.map((t) => {
              const on = t.status === "available";
              return (
                <li key={t.table_id} className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0">
                  <div>
                    <p className="font-medium">{t.name}</p>
                    <p className="text-sm text-muted-foreground">Seats {t.seating_capacity}{t.zone ? ` · ${t.zone.name}` : ""}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={on ? "success" : "danger"}>{on ? "Available" : "Unavailable"}</Badge>
                    <Button variant="outline" size="sm" onClick={() => toggle(t)}>{on ? "Mark unavailable" : "Mark available"}</Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
