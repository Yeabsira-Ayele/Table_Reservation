"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/input";
import { api } from "@/lib/api";
import { TABLE_CATEGORIES, type Table } from "@/types/table";

// The screen changes only after the server says yes.
export function TableManager({ initialTables }: { initialTables: Table[] }) {
  const [tables, setTables] = useState(initialTables);
  const [name, setName] = useState("");
  const [seats, setSeats] = useState("4");
  const [category, setCategory] = useState<string>(TABLE_CATEGORIES[0]);
  const [shape, setShape] = useState<"rect" | "round">("rect");
  const [posX, setPosX] = useState("0");
  const [posZ, setPosZ] = useState("0");
  const [rotation, setRotation] = useState("0");
  const [toDelete, setToDelete] = useState<Table | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const fail = (e: unknown, fallback: string) => setError(e instanceof Error ? e.message : fallback);

  async function add() {
    const label = name.trim();
    const n = Number(seats);
    const x = Number(posX);
    const z = Number(posZ);
    const rot = Number(rotation);
    if (!label || !Number.isInteger(n) || n < 1) {
      setError("Enter a table name and a whole number of seats.");
      return;
    }
    if (![x, z].every((v) => Number.isFinite(v) && v >= -50 && v <= 50) || !Number.isInteger(rot) || rot < 0 || rot > 359) {
      setError("Position must be between -50 and 50, and rotation a whole number from 0 to 359.");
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
          category,
          shape,
          // 3D size. Round tables need a radius, rectangular ones a width and depth.
          ...(shape === "round" ? { radius: 0.7 } : { width: n <= 2 ? 0.9 : n <= 4 ? 1.5 : 2.5, depth: 0.9 }),
          pos_x: x,
          pos_z: z,
          rotation: rot,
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
        <CardTitle>Add a table</CardTitle>
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <Field label="Name" htmlFor="table-name"><Input id="table-name" placeholder="Table 7" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Seats" htmlFor="table-seats"><Input id="table-seats" type="number" min={1} max={20} value={seats} onChange={(e) => setSeats(e.target.value)} /></Field>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Category" htmlFor="table-category">
            <Select id="table-category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {TABLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Shape" htmlFor="table-shape">
            <Select id="table-shape" value={shape} onChange={(e) => setShape(e.target.value as "rect" | "round")}>
              <option value="rect">Rectangular</option>
              <option value="round">Round</option>
            </Select>
          </Field>
          <Field label="Floor X" htmlFor="table-x"><Input id="table-x" type="number" step="0.1" value={posX} onChange={(e) => setPosX(e.target.value)} /></Field>
          <Field label="Floor Z" htmlFor="table-z"><Input id="table-z" type="number" step="0.1" value={posZ} onChange={(e) => setPosZ(e.target.value)} /></Field>
          <Field label="Rotation°" htmlFor="table-rot"><Input id="table-rot" type="number" min={0} max={359} value={rotation} onChange={(e) => setRotation(e.target.value)} /></Field>
        </div>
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
