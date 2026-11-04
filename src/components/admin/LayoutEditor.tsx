"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { api, ApiError } from "@/lib/api";
import { findFreeSpot, placementProblem } from "@/lib/floorplan";
import {
  type Draft, type DraftTable, fromPublished, restoreDraft, signature, snap, summarize, toPayload,
} from "@/lib/layoutDraft";
import { defaultFootprint } from "@/lib/threeLib/layout";
import type { TableDef } from "@/lib/types";
import type { BlockingBooking, LayoutProblem, PublishResponse, SaveDraftResponse, ServerDraft } from "@/types/layout";
import type { Table } from "@/types/legacy-table";
import { C, PLAN_VIEWBOX, PlanBackdrop, PlanLegend, PlanTable } from "./FloorPlan";

type PaletteType = { id: string; label: string; seats: number; shape: "rect" | "round"; category: string };

const PALETTE: PaletteType[] = [
  { id: "for_2", label: "Table for 2", seats: 2, shape: "rect", category: "for_2" },
  { id: "for_4", label: "Table for 4", seats: 4, shape: "rect", category: "for_4" },
  { id: "group_rect", label: "Group table (6)", seats: 6, shape: "rect", category: "group" },
  { id: "group_round", label: "Round table (6)", seats: 6, shape: "round", category: "group" },
];

const MAX_UNDO = 50;
const LIMITS = { x0: -10.9, x1: 6.9, z0: -9.9, z1: 10.1 }; // can't drag a table off the plan

type Drag = { key: string; dx: number; dz: number; before: Draft; moved: boolean };

type Failure = { message: string; status: number; problems?: LayoutProblem[]; blockingBookings?: BlockingBooking[] };
type Busy = "draft" | "publish" | "discard" | null;

const DRAFT_URL = "/admin/layout/draft";
const timeOf = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function Swatch({ type }: { type: PaletteType }) {
  return (
    <svg viewBox="-1.2 -1.2 2.4 2.4" className="size-9 shrink-0" aria-hidden>
      {type.shape === "round" ? (
        <circle r="0.7" fill="#2ecc71" stroke="#1f3d2b" strokeWidth="0.1" />
      ) : (
        <rect x={type.seats <= 2 ? -0.45 : type.seats <= 4 ? -0.75 : -1.1} y="-0.45" width={type.seats <= 2 ? 0.9 : type.seats <= 4 ? 1.5 : 2.2} height="0.9" rx="0.1" fill="#2ecc71" stroke="#1f3d2b" strokeWidth="0.1" />
      )}
    </svg>
  );
}

type Props = {
  published: Table[];
  version: string; // version of the published layout these tables belong to
  serverDraft: ServerDraft | null; // this admin's saved draft, if any
  onPublished: (message: string) => void; // the live layout changed: the parent reloads everything
  onReload: () => void; // reload the page data (used after a version conflict)
};

export function LayoutEditor({ published, version, serverDraft, onPublished, onReload }: Props) {
  const base = useMemo(() => fromPublished(published), [published]);
  const baseSig = useMemo(() => signature(base), [base]);

  // Work out the starting point once: the saved draft if it still fits the published layout, else the published layout.
  const [init] = useState(() => {
    if (!serverDraft) return { draft: base, restored: false, stale: false };
    const restored = serverDraft.base_version === version ? restoreDraft(serverDraft.data, published) : null;
    return restored ? { draft: restored, restored: true, stale: false } : { draft: base, restored: false, stale: true };
  });

  const [draft, setDraft] = useState<Draft>(init.draft);
  const [undo, setUndo] = useState<Draft[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState<{ text: string; warn: boolean } | null>(
    init.restored
      ? { text: "Your saved draft was restored.", warn: false }
      : init.stale
        ? { text: "Your saved draft was discarded because the published layout has changed since.", warn: true }
        : null,
  );
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);

  // What the server holds for this admin, and when it was saved.
  const [hasServerDraft, setHasServerDraft] = useState(init.restored);
  const [savedSig, setSavedSig] = useState(() => (init.restored ? signature(init.draft) : baseSig));
  const [savedAt, setSavedAt] = useState<string | null>(init.restored ? serverDraft?.updated_at ?? null : null);

  const [busy, setBusy] = useState<Busy>(null);
  const [failure, setFailure] = useState<Failure | null>(null);

  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<Drag | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  // A draft that no longer fits is useless: remove it from the server too (best effort).
  useEffect(() => {
    if (init.stale) api(DRAFT_URL, { method: "DELETE" }).catch(() => {});
  }, [init.stale]);

  const sig = useMemo(() => signature(draft), [draft]);
  const dirty = sig !== baseSig; // differs from what customers see
  const unsaved = sig !== savedSig; // differs from what is saved on the server

  // Warn before leaving the page with edits that are not saved anywhere.
  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  const available = useMemo(() => new Map(published.map((t) => [t.table_id, t.status === "available"])), [published]);
  const zone = useMemo(() => new Map(published.map((t) => [t.table_id, t.zone?.name])), [published]);

  const defs = useMemo(() => draft.tables.map((t) => t.def), [draft]);
  const problems = useMemo(() => new Map(draft.tables.map((t) => [t.key, placementProblem(t.def, defs)])), [draft, defs]);
  const invalidCount = [...problems.values()].filter(Boolean).length;
  // Tables the server pointed at in its last refusal.
  const serverIssues = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of failure?.problems ?? []) {
      if (typeof p !== 'string' && p.itemId) m.set(p.itemId, p.issue);
    }
    return m;
  }, [failure]);
  const issueOf = (key: string) => problems.get(key) ?? serverIssues.get(key) ?? null;
  const changes = useMemo(() => summarize(base, draft), [base, draft]);

  const sel = draft.tables.find((t) => t.key === selected) ?? null;
  const removedTables = base.tables.filter((t) => t.table_id !== null && draft.removed.includes(t.table_id));

  // ---------- edits ----------

  const commit = (next: Draft, prev: Draft = draftRef.current) => {
    setUndo((u) => [...u.slice(-(MAX_UNDO - 1)), prev]);
    setDraft(next);
    setFailure(null);
  };
  const withDef = (key: string, patch: Partial<TableDef>): Draft => ({
    ...draftRef.current,
    tables: draftRef.current.tables.map((t) => (t.key === key ? { ...t, def: { ...t.def, ...patch } as TableDef } : t)),
  });
  const othersOf = (key: string) => draftRef.current.tables.filter((t) => t.key !== key).map((t) => t.def);

  /** Try a change to one table; keep it only if the new spot is valid. */
  function tryChange(key: string, patch: Partial<TableDef>, what: string) {
    const t = draftRef.current.tables.find((x) => x.key === key);
    if (!t) return;
    const candidate = { ...t.def, ...patch } as TableDef;
    const problem = placementProblem(candidate, othersOf(key));
    if (problem) {
      setNote({ text: `Can't ${what}: ${problem.charAt(0).toLowerCase()}${problem.slice(1)}`, warn: true });
      return;
    }
    setNote(null);
    commit(withDef(key, patch));
  }

  const rotate = (key: string, delta: number) => {
    const t = draftRef.current.tables.find((x) => x.key === key);
    if (t) tryChange(key, { rot: (((t.def.rot ?? 0) + delta) % 360 + 360) % 360 }, "turn it there");
  };
  const nudge = (key: string, dx: number, dz: number) => {
    const t = draftRef.current.tables.find((x) => x.key === key);
    if (t) tryChange(key, { x: snap(t.def.x + dx), z: snap(t.def.z + dz) }, "move it there");
  };

  function remove(key: string) {
    const t = draftRef.current.tables.find((x) => x.key === key);
    if (!t) return;
    commit({
      tables: draftRef.current.tables.filter((x) => x.key !== key),
      removed: t.table_id === null ? draftRef.current.removed : [...draftRef.current.removed, t.table_id],
    });
    setSelected(null);
    setNote(null);
  }

  function putBack(tableId: number) {
    const original = base.tables.find((t) => t.table_id === tableId);
    if (!original) return;
    commit({ tables: [...draftRef.current.tables, original], removed: draftRef.current.removed.filter((id) => id !== tableId) });
    setSelected(original.key);
  }

  function addTable(type: PaletteType, at?: { x: number; z: number }) {
    const d = draftRef.current;
    const index = d.tables.reduce((m, t) => (t.table_id === null ? Math.max(m, Number(t.key.slice(1))) : m), 0) + 1;
    const number = [...d.tables.map((t) => t.name), ...removedTables.map((t) => t.name)].reduce((m, n) => {
      const hit = /^table\s*(\d+)$/i.exec(n.trim());
      return hit ? Math.max(m, Number(hit[1])) : m;
    }, 0) + 1;
    const draftDef: TableDef = { id: -index, type: type.label, cap: type.seats, x: 0, z: 0, loc: "", rot: 0, ...defaultFootprint(type.seats, type.shape) };
    const spot = at ?? findFreeSpot(draftDef, d.tables.map((t) => t.def));
    if (!spot) {
      setNote({ text: "There is no free space left on the plan for this table.", warn: true });
      return;
    }
    const def = { ...draftDef, x: spot.x, z: spot.z } as TableDef;
    const problem = placementProblem(def, d.tables.map((t) => t.def));
    if (problem) {
      setNote({ text: `Can't put a table there: ${problem.charAt(0).toLowerCase()}${problem.slice(1)}`, warn: true });
      return;
    }
    const made: DraftTable = { key: `n${index}`, table_id: null, name: `Table ${number}`, category: type.category, def };
    commit({ ...d, tables: [...d.tables, made] });
    setSelected(made.key);
    setNote(null);
  }

  function undoLast() {
    const prev = undo[undo.length - 1];
    if (!prev) return;
    setUndo((u) => u.slice(0, -1));
    setDraft(prev);
    setSelected(null);
    setNote(null);
    setFailure(null);
  }

  function fail(e: unknown) {
    if (e instanceof ApiError) {
      const body = e.body as { problems?: LayoutProblem[]; blockingBookings?: BlockingBooking[] } | null;
      setFailure({ message: e.message, status: e.status, problems: body?.problems, blockingBookings: body?.blockingBookings });
    } else {
      setFailure({ message: "Something went wrong. Nothing was changed.", status: 0 });
    }
  }

  /** Save draft: stores the plan on the server for this admin only. Customers are not affected. */
  async function saveDraft() {
    if (busy) return;
    setBusy("draft");
    setFailure(null);
    const current = draftRef.current;
    try {
      if (signature(current) === baseSig) {
        // Back to the published layout: there is nothing worth keeping.
        await api(DRAFT_URL, { method: "DELETE" });
        setHasServerDraft(false);
        setSavedAt(null);
        setSavedSig(baseSig);
        setNote({ text: "The plan matches the published layout, so the saved draft was removed.", warn: false });
      } else {
        const res = await api<SaveDraftResponse>(DRAFT_URL, {
          method: "PUT",
          body: JSON.stringify(toPayload(current, version)),
        });
        setHasServerDraft(true);
        setSavedAt(res.updated_at);
        setSavedSig(signature(current));
        setNote({ text: "Draft saved. Only you can see it. Customers still see the published layout.", warn: false });
      }
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  }

  /** Save layout: publishes the plan. The only action that changes what customers see. */
  async function publish() {
    if (busy) return;
    setConfirmPublish(false);
    setBusy("publish");
    setFailure(null);
    setNote(null);
    try {
      const res = await api<PublishResponse>("/admin/layout/publish", {
        method: "POST",
        body: JSON.stringify(toPayload(draftRef.current, version)),
      });
      // The draft is live now. Remove it (if this fails the draft just shows as out of date next time).
      if (hasServerDraft) await api(DRAFT_URL, { method: "DELETE" }).catch(() => {});
      const s = res.summary;
      const parts = s
        ? [
            s.added.length && `${s.added.length} added`,
            s.moved.length && `${s.moved.length} moved`,
            s.retired.length + s.deleted.length && `${s.retired.length + s.deleted.length} removed`,
          ].filter(Boolean)
        : [];
      onPublished(
        res.changed
          ? `Layout saved${parts.length ? `: ${parts.join(" · ")}` : ""}. Customers see it now.`
          : "Nothing changed: the plan already matched the published layout.",
      );
      if (!res.changed) setBusy(null); // the version is the same, so the parent keeps this editor
    } catch (e) {
      fail(e);
      setBusy(null);
    }
    // On success the parent reloads and replaces this editor, so there is nothing more to reset here.
  }

  async function discard() {
    setConfirmDiscard(false);
    setBusy("discard");
    setFailure(null);
    try {
      if (hasServerDraft) await api(DRAFT_URL, { method: "DELETE" });
      setDraft(base);
      setUndo([]);
      setSelected(null);
      setHasServerDraft(false);
      setSavedAt(null);
      setSavedSig(baseSig);
      setNote({ text: "Draft discarded. The plan shows the published layout again.", warn: false });
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  }

  // ---------- pointer: drag to move ----------

  const toPlan = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = svg.createSVGPoint();
    p.x = clientX;
    p.y = clientY;
    const r = p.matrixTransform(m.inverse());
    return { x: r.x, z: r.y };
  };

  function onTablePointerDown(e: React.PointerEvent<SVGGElement>, t: DraftTable) {
    e.stopPropagation();
    if (e.button !== 0) return;
    const pt = toPlan(e.clientX, e.clientY);
    if (!pt) return;
    setSelected(t.key);
    setNote(null);
    drag.current = { key: t.key, dx: pt.x - t.def.x, dz: pt.z - t.def.z, before: draftRef.current, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const d = drag.current;
    if (!d) return;
    const pt = toPlan(e.clientX, e.clientY);
    if (!pt) return;
    const x = Math.min(LIMITS.x1, Math.max(LIMITS.x0, snap(pt.x - d.dx)));
    const z = Math.min(LIMITS.z1, Math.max(LIMITS.z0, snap(pt.z - d.dz)));
    const cur = draftRef.current.tables.find((t) => t.key === d.key);
    if (!cur || (cur.def.x === x && cur.def.z === z)) return;
    d.moved = true;
    setDraft(withDef(d.key, { x, z })); // follows the pointer, red while the spot is not allowed
  }

  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    const cur = draftRef.current.tables.find((t) => t.key === d.key);
    const problem = cur ? placementProblem(cur.def, othersOf(d.key)) : null;
    if (problem) {
      setDraft(d.before); // snap back to where it was
      setNote({ text: `Put back where it was: ${problem.charAt(0).toLowerCase()}${problem.slice(1)}`, warn: true });
    } else {
      setUndo((u) => [...u.slice(-(MAX_UNDO - 1)), d.before]);
    }
  }

  // ---------- keyboard ----------

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const k = e.key;
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "z") {
      e.preventDefault();
      undoLast();
      return;
    }
    if (k === "Escape") return setSelected(null);
    if (!sel) return;
    const step = e.shiftKey ? 1 : 0.25;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[k]) {
      e.preventDefault();
      nudge(sel.key, ...moves[k]);
    } else if (k.toLowerCase() === "r") {
      e.preventDefault();
      rotate(sel.key, e.shiftKey ? -90 : 90);
    } else if (k === "Delete" || k === "Backspace") {
      e.preventDefault();
      remove(sel.key);
    }
  }

  // ---------- drop from the palette ----------

  function onDrop(e: React.DragEvent<SVGSVGElement>) {
    e.preventDefault();
    const type = PALETTE.find((p) => p.id === e.dataTransfer.getData("text/plain"));
    const pt = toPlan(e.clientX, e.clientY);
    if (type && pt) addTable(type, { x: snap(pt.x), z: snap(pt.z) });
  }

  const sentence = [
    changes.added && `${changes.added} added`,
    changes.moved && `${changes.moved} moved`,
    changes.removed && `${changes.removed} removed`,
  ].filter(Boolean).join(" · ");

  return (
    <div className="space-y-3" onKeyDown={onKeyDown}>
      <div aria-live="polite" className="space-y-2">
        <p className={`rounded-xl px-4 py-2 text-sm ${dirty ? "bg-accent/15 text-foreground" : "bg-soft text-muted-foreground"}`}>
          {dirty
            ? `Draft${sentence ? `: ${sentence}` : ""}. ${
                unsaved
                  ? "Not saved yet."
                  : `Saved${savedAt ? ` at ${timeOf(savedAt)}` : ""}.`
              } Only you can see this. Customers still see the published layout.`
            : unsaved
              ? "The plan matches the published layout, but an older draft is still saved. Press Save draft to clear it."
              : "No changes. This is the layout customers see."}
        </p>
        {failure && (
          <div role="alert" className="space-y-2 rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">
            <p className="font-medium">{failure.message}</p>
            {failure.problems && failure.problems.length > 0 && (
              <ul className="list-disc pl-5">
                {failure.problems.map((p, i) => (
                <li key={`${typeof p === 'string' ? p : p.itemId}-${i}`}>
                  {typeof p === 'string'
                    ? p
                    : <><span className="font-medium">{p.itemName}:</span> {p.issue}</>}
                </li>
              ))}
              </ul>
            )}
            {failure.blockingBookings && failure.blockingBookings.length > 0 && (
              <ul className="list-disc pl-5">
              {failure.blockingBookings.map((b, i) => (
                <li key={`${b.itemId}-${b.bookingId}-${i}`}>
                  {b.itemName}: {b.guestName}, {b.date} {b.startTime}–{b.endTime}
                </li>
              ))}
              </ul>
            )}
            {failure.status === 409 && !failure.blockingBookings && (
              <Button variant="outline" size="sm" onClick={onReload}>Reload the layout</Button>
            )}
          </div>
        )}
        {note && <p role="status" className={`rounded-xl px-4 py-2 text-sm ${note.warn ? "bg-danger/15 text-danger" : "bg-soft text-muted-foreground"}`}>{note.text}</p>}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_17rem]">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={undoLast} disabled={undo.length === 0 || !!busy}>Undo</Button>
            <Button variant="outline" size="sm" onClick={() => setConfirmDiscard(true)} disabled={(!dirty && !hasServerDraft) || !!busy}>Discard draft</Button>
            <span className="grow" />
            <Button variant="outline" size="sm" onClick={saveDraft} disabled={!unsaved || !!busy} title="Keep this plan for later. Customers are not affected.">
              {busy === "draft" ? "Saving…" : "Save draft"}
            </Button>
            <Button
              size="sm"
              onClick={() => setConfirmPublish(true)}
              disabled={!dirty || invalidCount > 0 || !!busy}
              title={invalidCount > 0 ? "Fix the red tables first" : "Publish this plan: customers see it straight away"}
            >
              {busy === "publish" ? "Saving…" : "Save layout"}
            </Button>
          </div>

          <div tabIndex={0} className="rounded-xl outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent" aria-label="Floor plan editor. Click a table, then use the arrow keys to move it, R to turn it, Delete to remove it.">
            <svg
              ref={svgRef}
              viewBox={PLAN_VIEWBOX}
              className="block max-h-[78vh] w-full touch-none select-none rounded-xl border border-border"
              style={{ background: C.outside }}
              onPointerDown={() => setSelected(null)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; }}
              onDrop={onDrop}
            >
              <PlanBackdrop />
              {draft.tables.map((t) => (
                <PlanTable
                  key={t.key}
                  def={t.def}
                  name={t.name}
                  available={t.table_id === null ? true : available.get(t.table_id) ?? true}
                  zone={t.table_id === null ? undefined : zone.get(t.table_id)}
                  invalid={issueOf(t.key) ?? undefined}
                  selected={t.key === selected}
                  onPointerDown={(e) => onTablePointerDown(e, t)}
                />
              ))}
            </svg>
          </div>
          <PlanLegend />
          <p className="mt-1 text-sm text-muted-foreground">Red tables are in a spot that isn't allowed (through a wall, on the bar, overlapping another table).</p>
        </div>

        <aside className="space-y-4">
          <section aria-label="Add a table" className="rounded-xl border border-border p-3">
            <h3 className="font-medium">Add a table</h3>
            <p className="mb-2 text-sm text-muted-foreground">Drag onto the plan, or click to place it on the first free spot.</p>
            <ul className="space-y-2">
              {PALETTE.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    draggable
                    onDragStart={(e) => { e.dataTransfer.setData("text/plain", p.id); e.dataTransfer.effectAllowed = "copy"; }}
                    onClick={() => addTable(p)}
                    className="flex w-full cursor-grab items-center gap-3 rounded-lg border border-border bg-background px-2 py-1.5 text-left hover:bg-soft"
                  >
                    <Swatch type={p} />
                    <span>
                      <span className="block text-sm font-medium">{p.label}</span>
                      <span className="block text-sm text-muted-foreground">Seats {p.seats}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Selected table" className="rounded-xl border border-border p-3">
            {sel ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-medium">{sel.name}</h3>
                  {sel.table_id === null ? <Badge tone="success">New</Badge> : null}
                </div>
                <p className="text-sm text-muted-foreground">Seats {sel.def.cap}</p>
                {issueOf(sel.key) && <p className="mt-1 text-sm text-danger">{issueOf(sel.key)}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => rotate(sel.key, -15)} aria-label="Turn left 15 degrees">↺ 15°</Button>
                  <Button variant="outline" size="sm" onClick={() => rotate(sel.key, 15)} aria-label="Turn right 15 degrees">↻ 15°</Button>
                  <Button variant="outline" size="sm" onClick={() => rotate(sel.key, 90)}>Turn 90°</Button>
                  <Button variant="outline" size="sm" onClick={() => remove(sel.key)}>Remove from plan</Button>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Click a table to select it. Drag to move it. Press R to turn it and Delete to remove it. Arrow keys nudge it.</p>
            )}
          </section>

          {removedTables.length > 0 && (
            <section aria-label="Removed tables" className="rounded-xl border border-border p-3">
              <h3 className="font-medium">Removed from the plan</h3>
              <p className="mb-2 text-sm text-muted-foreground">Still on the published layout until you save.</p>
              <ul className="space-y-1">
                {removedTables.map((t) => (
                  <li key={t.key} className="flex items-center justify-between gap-2 text-sm">
                    <span>{t.name}</span>
                    <Button variant="outline" size="sm" onClick={() => t.table_id !== null && putBack(t.table_id)}>Put back</Button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {invalidCount > 0 && <p className="text-sm text-danger">{invalidCount} table{invalidCount === 1 ? " is" : "s are"} in a spot that isn't allowed. Fix {invalidCount === 1 ? "it" : "them"} before saving.</p>}
        </aside>
      </div>

      <Dialog
        open={confirmPublish}
        onClose={() => setConfirmPublish(false)}
        title="Save this layout?"
        description={`Customers will see the new floor plan straight away${sentence ? ` (${sentence})` : ""}. Tables with booking history are retired, not erased.`}
      >
        <Button variant="outline" onClick={() => setConfirmPublish(false)}>Keep editing</Button>
        <Button onClick={publish}>Save layout</Button>
      </Dialog>

      <Dialog open={confirmDiscard} onClose={() => setConfirmDiscard(false)} title="Discard your draft?" description="Your changes to the floor plan, including a saved draft, will be lost. The published layout isn't affected.">
        <Button variant="outline" onClick={() => setConfirmDiscard(false)}>Keep editing</Button>
        <Button variant="danger" onClick={discard}>Discard draft</Button>
      </Dialog>
    </div>
  );
}
