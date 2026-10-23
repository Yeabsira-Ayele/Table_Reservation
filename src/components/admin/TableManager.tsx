"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/input";
import { api } from "@/lib/api";
import { findFreeSpot } from "@/lib/floorplan";
import { defaultFootprint, toTableDef } from "@/lib/threeLib/layout";
import type { TableDef } from "@/lib/types";
import { type Table, type TableCategory } from "@/types/table";
import { FloorPlan } from "./FloorPlan";

// The screen changes only after the server says yes.
// Chosen automatically from the seat count (matches enum TableCategory in the database).
const categoryFor = (seats: number): TableCategory => (seats <= 2 ? "for_2" : seats <= 4 ? "for_4" : "group");

export function TableManager({ initialTables }: { initialTables: Table[] }) {
  const [tables, setTables] = useState(initialTables);
  const [name, setName] = useState("");
  const [seats, setSeats] = useState("4");
  const [shape, setShape] = useState<"rect" | "round">("rect");
  const [toDelete, setToDelete] = useState<Table | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown, fallback: string) => setError(e instanceof Error ? e.message : fallback);

  async function add() {
    const label = name.trim();
    const n = Number(seats);
    if (!label || !Number.isInteger(n) || n < 1) {
      setError("Enter a table name and a whole number of seats.");
      return;
    }
    // The admin never types coordinates: the table goes on the first free spot of the floor plan.
    const size = defaultFootprint(n, shape);
    const draft: TableDef = { id: -1, type: "", cap: n, x: 0, z: 0, loc: "", rot: 0, ...size };
    const existing = tables.map(toTableDef).filter((d): d is TableDef => d !== null);
    const spot = findFreeSpot(draft, existing);
    if (!spot) {
      setError("There is no free space left on the floor plan for a table this size.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const created = await api<Table>("/admin/tables", {
        method: "POST",
        body: JSON.stringify({
          name: label,
          seating_capacity: n,
          category: categoryFor(n),
          shape,
          // 3D size. Round tables need a radius, rectangular ones a width and depth.
          ...(size.shape === "round" ? { radius: size.r } : { width: size.w, depth: size.d }),
          pos_x: spot.x,
          pos_z: spot.z,
          rotation: 0,
        }),
      });
      setTables((t) => [...t, created]);
      setName("");
    } catch (e) {
      fail(e, "Could not add the table.");
    } finally {
      setBusy(false);
    }
  }

  async function toggle(t: Table) {
    setError("");
    try {
      const updated = await api<Table>(`/admin/tables/${t.table_id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: t.status === "available" ? "unavailable" : "available" }),
      });
      setTables((list) => list.map((x) => (x.table_id === t.table_id ? { ...x, ...updated } : x)));
    } catch (e) {
      fail(e, "Could not update the table.");
    }
  }

  async function remove() {
    if (!toDelete) return;
    setError("");
    try {
      await api(`/admin/tables/${toDelete.table_id}`, { method: "DELETE" });
      setTables((t) => t.filter((x) => x.table_id !== toDelete.table_id));
    } catch (e) {
      fail(e, "Could not delete the table.");
    }
    setToDelete(null);
  }

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">{error}</p>}

      <Card>
        <CardTitle>Floor plan</CardTitle>
        <FloorPlan tables={tables} />
      </Card>

      <Card>
        <CardTitle>Add a table</CardTitle>
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem_12rem]">
          <Field label="Name" htmlFor="table-name"><Input id="table-name" placeholder="Table 7" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Seats" htmlFor="table-seats"><Input id="table-seats" type="number" min={1} max={20} value={seats} onChange={(e) => setSeats(e.target.value)} /></Field>
          <Field label="Shape" htmlFor="table-shape">
            <Select id="table-shape" value={shape} onChange={(e) => setShape(e.target.value as "rect" | "round")}>
              <option value="rect">Rectangular</option>
              <option value="round">Round</option>
            </Select>
          </Field>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">The new table is placed on the first free spot in the floor plan above.</p>
        <div className="mt-4 flex justify-end">
          <Button size="lg" onClick={add} disabled={busy}>{busy ? "Adding…" : "Add table"}</Button>
        </div>
      </Card>

      <Card>
        <CardTitle>All tables</CardTitle>
        {tables.length === 0 ? (
          <p className="py-6 text-center text-muted-foreground">No tables yet. Add your first one above.</p>
        ) : (
          <ul>
            {tables.map((t) => {
              const on = t.status === "available";
              return (
                <li key={t.table_id} className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-0">
                  <div>
                    <p className="font-medium">{t.name}</p>
                    <p className="text-sm text-muted-foreground">Seats {t.seating_capacity}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={on ? "success" : "danger"}>{on ? "Available" : "Unavailable"}</Badge>
                    <Button variant="outline" size="sm" onClick={() => toggle(t)}>{on ? "Mark unavailable" : "Mark available"}</Button>
                    <Button variant="outline" size="sm" aria-label={`Delete ${t.name}`} onClick={() => setToDelete(t)}>Delete</Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Dialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        title={`Delete ${toDelete?.name ?? "table"}?`}
        description="Guests will no longer be able to book this table."
      >
        <Button variant="outline" onClick={() => setToDelete(null)}>Cancel</Button>
        <Button variant="danger" onClick={remove}>Delete table</Button>
      </Dialog>
    </div>
  );
}
