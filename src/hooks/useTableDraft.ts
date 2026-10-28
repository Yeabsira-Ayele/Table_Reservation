'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { findFreeSpot, placementProblem } from '@/lib/floorplan';
import { type Draft, type DraftTable, fromPublished, restoreDraft, signature, snap, summarize, toPayload } from '@/lib/layoutDraft';
import { defaultFootprint } from '@/lib/threeLib/layout';
import type { TableDef } from '@/lib/types';
import type { BlockingBooking, LayoutProblem, PublishResponse, SaveDraftResponse, ServerDraft } from '@/types/layout';
import type { Table } from '@/types/table';

/**
 * The reservable tables (and the chairs that come with them) inside the 3D editor.
 * Same rules and same server calls as the floor-plan editor on the Tables screen:
 *   - edits are kept as a draft only you can see (saved automatically to PUT /admin/layout/draft),
 *   - customers see them only after "Publish tables" (POST /admin/layout/publish), which the server
 *     refuses if a booking would be affected.
 */

export type TablePaletteItem = { id: string; label: string; seats: number; shape: 'rect' | 'round'; category: string };
export const TABLE_PALETTE: TablePaletteItem[] = [
  { id: 'for_2', label: 'Table for 2', seats: 2, shape: 'rect', category: 'for_2' },
  { id: 'for_4', label: 'Table for 4', seats: 4, shape: 'rect', category: 'for_4' },
  { id: 'group_rect', label: 'Group table (6)', seats: 6, shape: 'rect', category: 'group' },
  { id: 'group_round', label: 'Round table (6)', seats: 6, shape: 'round', category: 'group' },
];

export type TableFailure = { message: string; status: number; problems?: LayoutProblem[]; bookings?: BlockingBooking[] };
export type TableDraftState = 'published' | 'saving' | 'draft' | 'error';

const DRAFT_URL = '/admin/layout/draft';
const MAX_UNDO = 50;
const SAVE_DELAY_MS = 1200;

interface Args {
  published: Table[];
  version: string;
  serverDraft: ServerDraft | null;
  onPublished: (message: string) => void;
}

export function useTableDraft({ published, version, serverDraft, onPublished }: Args) {
  const base = useMemo(() => fromPublished(published), [published]);
  const baseSig = useMemo(() => signature(base), [base]);

  const [init] = useState(() => {
    if (!serverDraft) return { draft: base, restored: false, stale: false };
    const restored = serverDraft.base_version === version ? restoreDraft(serverDraft.data, published) : null;
    return restored ? { draft: restored, restored: true, stale: false } : { draft: base, restored: false, stale: true };
  });

  const [draft, setDraft] = useState<Draft>(init.draft);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [revision, setRevision] = useState(0); // bumped when the 3D view must snap tables back to the draft
  const [note, setNote] = useState<{ text: string; warn: boolean } | null>(
    init.restored ? { text: 'Your saved table draft was restored.', warn: false } : init.stale ? { text: 'Your saved table draft was discarded because the published layout changed since.', warn: true } : null,
  );
  const [failure, setFailure] = useState<TableFailure | null>(null);
  const [busy, setBusy] = useState<'draft' | 'publish' | 'discard' | null>(null);
  const [hasServerDraft, setHasServerDraft] = useState(init.restored);
  const [savedSig, setSavedSig] = useState(() => (init.restored ? signature(init.draft) : baseSig));
  const [undoCount, setUndoCount] = useState(0);
  const undoStack = useRef<Draft[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (init.stale) api(DRAFT_URL, { method: 'DELETE' }).catch(() => {});
  }, [init.stale]);

  const sig = useMemo(() => signature(draft), [draft]);
  const dirty = sig !== baseSig; // differs from what customers see
  const unsaved = sig !== savedSig; // differs from what the server holds as your draft

  const defs = useMemo(() => draft.tables.map((t) => t.def), [draft]);
  const problems = useMemo(() => new Map(draft.tables.map((t) => [t.key, placementProblem(t.def, defs)])), [draft, defs]);
  const serverIssues = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of failure?.problems ?? []) {
      const key = p.table_id != null ? `t${p.table_id}` : p.client_id;
      if (key) m.set(key, p.problem);
    }
    return m;
  }, [failure]);
  const issueOf = (key: string) => problems.get(key) ?? serverIssues.get(key) ?? null;
  const changes = useMemo(() => summarize(base, draft), [base, draft]);
  const selected = draft.tables.find((t) => t.key === selectedKey) ?? null;
  const removedTables = base.tables.filter((t) => t.table_id !== null && draft.removed.includes(t.table_id));

  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  // ---------- edits ----------

  const commit = useCallback((next: Draft) => {
    undoStack.current = [...undoStack.current.slice(-(MAX_UNDO - 1)), draftRef.current];
    setUndoCount(undoStack.current.length);
    draftRef.current = next;
    setDraft(next);
    setFailure(null);
  }, []);

  const withDef = (key: string, patch: Partial<TableDef>): Draft => ({
    ...draftRef.current,
    tables: draftRef.current.tables.map((t) => (t.key === key ? { ...t, def: { ...t.def, ...patch } as TableDef } : t)),
  });

  /** Tries a change to one table; keeps it only if the new spot is allowed. Returns whether it was kept. */
  const tryChange = useCallback(
    (key: string, patch: Partial<TableDef>, what: string): boolean => {
      const t = draftRef.current.tables.find((x) => x.key === key);
      if (!t) return false;
      const candidate = { ...t.def, ...patch } as TableDef;
      const others = draftRef.current.tables.filter((x) => x.key !== key).map((x) => x.def);
      const problem = placementProblem(candidate, others);
      if (problem) {
        setNote({ text: `Can't ${what}: ${problem.charAt(0).toLowerCase()}${problem.slice(1)}`, warn: true });
        setRevision((r) => r + 1); // the 3D table is snapped back
        return false;
      }
      setNote(null);
      commit(withDef(key, patch));
      return true;
    },
    [commit],
  );

  /** The 3D gizmo finished moving/turning table `tableId` (the id the 3D scene knows it by). */
  const dropTable = useCallback(
    (tableId: number, patch: { x?: number; z?: number; rotY?: number }) => {
      const t = draftRef.current.tables.find((x) => x.def.id === tableId);
      if (!t) return;
      const next: Partial<TableDef> = {};
      if (patch.x !== undefined) next.x = snap(patch.x);
      if (patch.z !== undefined) next.z = snap(patch.z);
      if (patch.rotY !== undefined) next.rot = Math.round(patch.rotY) % 360;
      if (next.x === t.def.x && next.z === t.def.z && (next.rot ?? t.def.rot ?? 0) === (t.def.rot ?? 0)) return setRevision((r) => r + 1);
      tryChange(t.key, next, 'put it there');
    },
    [tryChange],
  );

  const setPosition = useCallback((key: string, patch: { x?: number; z?: number; rot?: number }) => tryChange(key, patch, 'move it there'), [tryChange]);

  const rotate = useCallback(
    (key: string, delta: number) => {
      const t = draftRef.current.tables.find((x) => x.key === key);
      if (t) tryChange(key, { rot: ((((t.def.rot ?? 0) + delta) % 360) + 360) % 360 }, 'turn it there');
    },
    [tryChange],
  );

  const remove = useCallback(
    (key: string) => {
      const t = draftRef.current.tables.find((x) => x.key === key);
      if (!t) return;
      commit({ tables: draftRef.current.tables.filter((x) => x.key !== key), removed: t.table_id === null ? draftRef.current.removed : [...draftRef.current.removed, t.table_id] });
      setSelectedKey(null);
      setNote(null);
    },
    [commit],
  );

  const putBack = useCallback(
    (tableId: number) => {
      const original = base.tables.find((t) => t.table_id === tableId);
      if (!original) return;
      commit({ tables: [...draftRef.current.tables, original], removed: draftRef.current.removed.filter((id) => id !== tableId) });
      setSelectedKey(original.key);
    },
    [base, commit],
  );

  const add = useCallback(
    (type: TablePaletteItem) => {
      const d = draftRef.current;
      const index = d.tables.reduce((m, t) => (t.table_id === null ? Math.max(m, Number(t.key.slice(1))) : m), 0) + 1;
      const number =
        [...d.tables.map((t) => t.name), ...removedTables.map((t) => t.name)].reduce((m, n) => {
          const hit = /^table\s*(\d+)$/i.exec(n.trim());
          return hit ? Math.max(m, Number(hit[1])) : m;
        }, 0) + 1;
      const proto: TableDef = { id: -index, type: type.label, cap: type.seats, x: 0, z: 0, loc: '', rot: 0, ...defaultFootprint(type.seats, type.shape) };
      const spot = findFreeSpot(proto, d.tables.map((t) => t.def));
      if (!spot) return setNote({ text: 'There is no free space left for this table.', warn: true });
      const def = { ...proto, x: spot.x, z: spot.z } as TableDef;
      const made: DraftTable = { key: `n${index}`, table_id: null, name: `Table ${number}`, category: type.category, def };
      commit({ ...d, tables: [...d.tables, made] });
      setSelectedKey(made.key);
      setNote(null);
    },
    [commit, removedTables],
  );

  const undo = useCallback(() => {
    const prev = undoStack.current[undoStack.current.length - 1];
    if (!prev) return;
    undoStack.current = undoStack.current.slice(0, -1);
    setUndoCount(undoStack.current.length);
    draftRef.current = prev;
    setDraft(prev);
    setSelectedKey(null);
    setNote(null);
    setFailure(null);
  }, []);

  // ---------- server ----------

  const fail = (e: unknown) => {
    if (e instanceof ApiError) {
      const body = e.body as { problems?: LayoutProblem[]; bookings?: BlockingBooking[] } | null;
      setFailure({ message: e.message, status: e.status, problems: body?.problems, bookings: body?.bookings });
    } else setFailure({ message: 'Something went wrong. Nothing was changed.', status: 0 });
  };

  const saveDraft = useCallback(async () => {
    const current = draftRef.current;
    const cur = signature(current);
    if (cur === savedSig) return;
    setBusy('draft');
    try {
      if (cur === baseSig) {
        await api(DRAFT_URL, { method: 'DELETE' }); // back to the published layout: nothing worth keeping
        setHasServerDraft(false);
      } else {
        await api<SaveDraftResponse>(DRAFT_URL, { method: 'PUT', body: JSON.stringify(toPayload(current, version)) });
        setHasServerDraft(true);
      }
      setSavedSig(cur);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  }, [baseSig, savedSig, version]);

  // Save the draft automatically a moment after the last change (customers are not affected).
  useEffect(() => {
    if (!unsaved || busy || failure) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void saveDraft(), SAVE_DELAY_MS);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [unsaved, busy, failure, sig, saveDraft]);

  /** Publishes the table layout: the only action that changes what customers see. */
  const publish = useCallback(async () => {
    if (busy) return;
    setBusy('publish');
    setFailure(null);
    setNote(null);
    try {
      const res = await api<PublishResponse>('/admin/layout/publish', { method: 'POST', body: JSON.stringify(toPayload(draftRef.current, version)) });
      if (hasServerDraft) await api(DRAFT_URL, { method: 'DELETE' }).catch(() => {});
      const s = res.summary;
      const parts = s ? [s.added.length && `${s.added.length} added`, s.moved.length && `${s.moved.length} moved`, s.retired.length + s.deleted.length && `${s.retired.length + s.deleted.length} removed`].filter(Boolean) : [];
      onPublished(res.changed ? `Tables published${parts.length ? `: ${parts.join(' · ')}` : ''}. Customers see them now.` : 'Nothing changed: the tables already matched the published layout.');
      if (!res.changed) setBusy(null);
    } catch (e) {
      fail(e);
      setBusy(null);
    }
  }, [busy, hasServerDraft, onPublished, version]);

  const discard = useCallback(async () => {
    setBusy('discard');
    setFailure(null);
    try {
      if (hasServerDraft) await api(DRAFT_URL, { method: 'DELETE' });
      draftRef.current = base;
      setDraft(base);
      undoStack.current = [];
      setUndoCount(0);
      setSelectedKey(null);
      setHasServerDraft(false);
      setSavedSig(baseSig);
      setNote({ text: 'Table draft discarded. The tables show the published layout again.', warn: false });
      setRevision((r) => r + 1);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  }, [base, baseSig, hasServerDraft]);

  const state: TableDraftState = failure && !failure.problems ? 'error' : busy === 'draft' || unsaved ? 'saving' : dirty ? 'draft' : 'published';

  return {
    defs, revision, draft, selected, selectedKey, selectTableId: (id: number | null) => setSelectedKey(id === null ? null : draftRef.current.tables.find((t) => t.def.id === id)?.key ?? null),
    selectKey: setSelectedKey, issueOf, changes, removedTables, dirty, note, failure, busy, state, canUndo: undoCount > 0,
    dropTable, setPosition, rotate, remove, putBack, add, undo, publish, discard, dismissNote: () => setNote(null),
  };
}
