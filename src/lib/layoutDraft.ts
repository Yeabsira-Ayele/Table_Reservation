import { CATEGORY_LABEL, type Table, type TableCategory } from '@/types/legacy-table';
import type { LayoutPayload, LayoutTablePayload } from '@/types/layout';
import { defaultFootprint, toTableDef } from '@/lib/threeLib/layout';
import type { TableDef } from '@/lib/types';

/**
 * The admin's unsaved version of the floor plan, in the shape the editor works with.
 * "Save draft" sends it to the server (toPayload); opening the page brings it back (restoreDraft).
 * Customers keep seeing the published layout until "Save layout" publishes it.
 */

export type DraftTable = {
  key: string; // stable id for React: "t12" = published table 12, "n3" = new table #3
  table_id: number | null; // null = does not exist on the server yet
  name: string;
  category: string; // enum TableCategory: for_2 | for_4 | group
  def: TableDef; // geometry the plan and the 3D scene draw
};

export type Draft = {
  tables: DraftTable[];
  removed: number[]; // published table_ids the admin took off the plan
};

/** Layout part only: availability (status) is never part of a layout. */
export function fromPublished(tables: Table[]): Draft {
  const out: DraftTable[] = [];
  for (const t of tables) {
    const def = toTableDef(t);
    if (def) out.push({ key: `t${t.table_id}`, table_id: t.table_id, name: t.name, category: t.category ?? '', def });
  }
  return { tables: out, removed: [] };
}

/** Round to the grid so positions stay tidy. */
export const snap = (v: number, step = 0.25) => Number((Math.round(v / step) * step).toFixed(3));

const sizeKey = (d: TableDef) => (d.shape === 'round' ? `r${d.r}` : `${d.w}x${d.d}`);

/** A string that changes whenever the layout changes (used to detect unsaved edits). */
export function signature(draft: Draft): string {
  const rows = draft.tables
    .map((t) => `${t.key}|${t.name}|${t.def.shape}|${sizeKey(t.def)}|${t.def.cap}|${t.def.x}|${t.def.z}|${t.def.rot ?? 0}`)
    .sort();
  return `${rows.join(';')}#${[...draft.removed].sort((a, b) => a - b).join(',')}`;
}

export function summarize(published: Draft, draft: Draft) {
  const before = new Map(published.tables.map((t) => [t.table_id, t.def]));
  let moved = 0;
  let added = 0;
  for (const t of draft.tables) {
    if (t.table_id === null) {
      added += 1;
      continue;
    }
    const b = before.get(t.table_id);
    if (b && (b.x !== t.def.x || b.z !== t.def.z || (b.rot ?? 0) !== (t.def.rot ?? 0))) moved += 1;
  }
  return { added, moved, removed: draft.removed.length };
}

// ---------- to / from the server ----------

const categoryForSeats = (cap: number): TableCategory => (cap <= 2 ? 'for_2' : cap <= 4 ? 'for_4' : 'group');

/** The request body for PUT /admin/layout/draft and POST /admin/layout/publish. */
export function toPayload(draft: Draft, baseVersion: string): LayoutPayload {
  const tables: LayoutTablePayload[] = draft.tables.map((t) => {
    const d = t.def;
    return {
      table_id: t.table_id,
      client_id: t.key,
      name: t.name,
      category: t.category || categoryForSeats(d.cap),
      shape: d.shape,
      seating_capacity: d.cap,
      width: d.shape === 'rect' ? d.w : null,
      depth: d.shape === 'rect' ? d.d : null,
      radius: d.shape === 'round' ? d.r : null,
      pos_x: d.x,
      pos_z: d.z,
      rotation: Math.round(d.rot ?? 0), // the server wants whole degrees
    };
  });
  return { base_version: baseVersion, tables, removed: draft.removed };
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * Turns a draft stored on the server back into an editor draft.
 * Existing tables keep their published shape, size and seats (the server only ever applies position and
 * rotation to them), so only x, z and rotation come from the draft.
 * Returns null if the draft doesn't fit the published tables any more or is damaged.
 */
export function restoreDraft(data: unknown, published: Table[]): Draft | null {
  const d = data as { tables?: unknown; removed?: unknown } | null;
  if (!d || !Array.isArray(d.tables) || !Array.isArray(d.removed)) return null;

  const pub = new Map(published.map((t) => [t.table_id, t]));
  const raws = d.tables as Partial<LayoutTablePayload>[];

  // Keys "n<number>" for new tables must be unique and must not clash with the ones we add later.
  const used = new Set<number>();
  const nextIndex = () => {
    let i = 1;
    while (used.has(i)) i += 1;
    used.add(i);
    return i;
  };
  for (const r of raws) {
    const hit = r && r.table_id == null ? /^n(\d+)$/.exec(String(r.client_id ?? '')) : null;
    if (hit) used.add(Number(hit[1]));
  }

  const out: DraftTable[] = [];
  const seenKeys = new Set<string>();
  for (const r of raws) {
    if (!r || !isNum(r.pos_x) || !isNum(r.pos_z)) return null;
    const rot = isNum(r.rotation) ? r.rotation : 0;

    if (r.table_id != null) {
      const row = pub.get(r.table_id);
      const def = row ? toTableDef(row) : null;
      if (!row || !def) return null; // the table is gone: the draft is out of date
      out.push({
        key: `t${row.table_id}`,
        table_id: row.table_id,
        name: row.name,
        category: row.category ?? '',
        def: { ...def, x: r.pos_x, z: r.pos_z, rot } as TableDef,
      });
    } else {
      if (!isNum(r.seating_capacity) || typeof r.name !== 'string') return null;
      const shape = r.shape === 'round' ? 'round' : 'rect';
      const hit = /^n(\d+)$/.exec(String(r.client_id ?? ''));
      let index = hit ? Number(hit[1]) : nextIndex();
      while (seenKeys.has(`n${index}`)) index = nextIndex();
      const category = r.category ?? categoryForSeats(r.seating_capacity);
      out.push({
        key: `n${index}`,
        table_id: null,
        name: r.name,
        category,
        def: {
          id: -index,
          type: CATEGORY_LABEL[category as TableCategory] ?? `Table for ${r.seating_capacity}`,
          cap: r.seating_capacity,
          x: r.pos_x,
          z: r.pos_z,
          loc: '',
          rot,
          ...defaultFootprint(r.seating_capacity, shape),
        } as TableDef,
      });
    }
    seenKeys.add(out[out.length - 1].key);
  }

  const removed = d.removed.filter(isNum);
  if (removed.length !== d.removed.length || removed.some((id) => !pub.has(id))) return null;
  return { tables: out, removed };
}
