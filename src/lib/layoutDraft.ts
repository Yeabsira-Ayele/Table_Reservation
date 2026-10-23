import { toTableDef } from '@/lib/threeLib/layout';
import type { TableDef } from '@/lib/types';
import type { Table } from '@/types/table';

/**
 * The admin's unsaved version of the floor plan.
 * It lives in this browser only. Nothing here reaches the server, so customers keep seeing the
 * published layout until the admin saves (that button is connected in the next step).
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

/** A string that changes whenever the layout changes (used to detect unsaved edits and stale drafts). */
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

// ---------- browser storage ----------

const KEY = 'layout-draft-v1';

type Stored = { base: string; draft: Draft };

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function looksValid(s: unknown): s is Stored {
  const d = (s as Stored | null)?.draft;
  return (
    typeof (s as Stored | null)?.base === 'string' &&
    !!d &&
    Array.isArray(d.tables) &&
    Array.isArray(d.removed) &&
    d.tables.every((t) => typeof t?.key === 'string' && typeof t?.name === 'string' && isNum(t?.def?.x) && isNum(t?.def?.z) && isNum(t?.def?.cap)) &&
    d.removed.every(isNum)
  );
}

export function loadDraft(): Stored | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return looksValid(parsed) ? parsed : null;
  } catch {
    return null; // storage blocked or corrupted: just start from the published layout
  }
}

export function storeDraft(base: string, draft: Draft) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ base, draft }));
  } catch {
    /* storage full or blocked: the draft simply won't survive a refresh */
  }
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
