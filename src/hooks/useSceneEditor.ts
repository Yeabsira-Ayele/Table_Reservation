'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/lib/api';
import { saveScene, type LoadedScene } from '@/lib/sceneApi';
import { SCENE_LIMITS, type FloorKind, type ModelKind, type PartId, type PartOverride, type SceneLayout, type SceneObject } from '@/types/scene';
import { ROOM } from '@/lib/legacyRoom';
import type { Catalog } from '@/types/table';

export type SaveState = 'saved' | 'dirty' | 'saving' | 'error' | 'conflict';

const MAX_UNDO = 100;
const SAVE_DELAY_MS = 700;

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const round = (v: number, d = 3) => Number(v.toFixed(d));
const clamp = (v: number, [a, b]: readonly [number, number]) => Math.min(b, Math.max(a, v));

/** Where the n-th copy of a new batch goes: a tidy grid around the middle of the room. */
function gridSpot(kind: ModelKind, index: number, total: number, catalog: Catalog | null) {
  const definition = catalog?.types.find((type) => type.model_builder === kind);
  const w = definition?.default_size.width ?? 1;
  const d = definition?.default_size.depth ?? 1;
  const gap = 0.35;
  const cols = Math.max(1, Math.ceil(Math.sqrt(total)));
  const rows = Math.ceil(total / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    x: round((col - (cols - 1) / 2) * (w + gap)),
    z: round((row - (rows - 1) / 2) * (d + gap)),
  };
}

export function makeObject(kind: ModelKind, at: { x: number; z: number }): SceneObject {
  return { id: newId(), kind, x: at.x, y: 0, z: at.z, rotY: 0, sx: 1, sy: 1, sz: 1 };
}

/**
 * Editing state for the decor layout: the list, selection, undo/redo, and automatic saving.
 * `update(..., live = true)` is for drags (no undo step per frame); the drag's last call commits one.
 */
export function useSceneEditor(initial: LoadedScene, catalog: Catalog | null) {
  const [layout, setLayout] = useState<SceneLayout>(initial.layout);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [error, setError] = useState<string | null>(null);
  // History lives in refs (state updaters must not have side effects); `bump` re-renders the buttons.
  const pastRef = useRef<SceneLayout[]>([]);
  const futureRef = useRef<SceneLayout[]>([]);
  const [, bump] = useState(0);

  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const versionRef = useRef(initial.version);
  const dragBase = useRef<SceneLayout | null>(null); // layout before the current drag started
  const savedJson = useRef(JSON.stringify(initial.layout));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saving = useRef(false);

  // ---------- saving ----------

  const flush = useCallback(async () => {
    if (saving.current) return; // the running save re-checks when it ends
    const json = JSON.stringify(layoutRef.current);
    if (json === savedJson.current) return setSaveState('saved');
    saving.current = true;
    setSaveState('saving');
    try {
      versionRef.current = await saveScene(layoutRef.current, versionRef.current, initial.storage);
      savedJson.current = json;
      setError(null);
      setSaveState(JSON.stringify(layoutRef.current) === json ? 'saved' : 'dirty');
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setSaveState('conflict');
        setError('The restaurant layout was changed somewhere else. Reload to see the latest version.');
      } else {
        setSaveState('error');
        setError(e instanceof Error ? e.message : 'Could not save.');
      }
      saving.current = false;
      return;
    }
    saving.current = false;
    if (JSON.stringify(layoutRef.current) !== savedJson.current) void flush(); // edited while saving
  }, [initial.storage]);

  const scheduleSave = useCallback(() => {
    setSaveState((s) => (s === 'conflict' ? s : 'dirty'));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
  }, [flush]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  // Warn before leaving with changes that are not saved yet.
  useEffect(() => {
    if (saveState === 'saved') return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saveState]);

  // ---------- history ----------

  /** Applies a change as one undo step. */
  const commit = useCallback(
    (next: SceneLayout) => {
      const before = dragBase.current ?? layoutRef.current;
      dragBase.current = null;
      pastRef.current = [...pastRef.current.slice(-(MAX_UNDO - 1)), before];
      futureRef.current = [];
      layoutRef.current = next;
      setLayout(next);
      bump((n) => n + 1);
      scheduleSave();
    },
    [scheduleSave],
  );

  const jump = useCallback(
    (to: SceneLayout) => {
      layoutRef.current = to;
      setLayout(to);
      setSelectedId((id) => (to.objects.some((o) => o.id === id) ? id : null));
      bump((n) => n + 1);
      scheduleSave();
    },
    [scheduleSave],
  );

  const undo = useCallback(() => {
    const prev = pastRef.current[pastRef.current.length - 1];
    if (!prev) return;
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [...futureRef.current, layoutRef.current];
    jump(prev);
  }, [jump]);

  const redo = useCallback(() => {
    const next = futureRef.current[futureRef.current.length - 1];
    if (!next) return;
    futureRef.current = futureRef.current.slice(0, -1);
    pastRef.current = [...pastRef.current, layoutRef.current];
    jump(next);
  }, [jump]);

  // ---------- edits ----------

  const patchObjects = (l: SceneLayout, id: string, patch: Partial<SceneObject>): SceneLayout => ({
    ...l,
    objects: l.objects.map((o) => (o.id === id ? { ...o, ...patch } : o)),
  });

  /** Applies a new layout: live = while dragging (no undo step yet), otherwise one undo step. */
  const apply = useCallback(
    (next: SceneLayout, live: boolean) => {
      if (live) {
        if (!dragBase.current) dragBase.current = layoutRef.current;
        layoutRef.current = next;
        setLayout(next);
        scheduleSave();
      } else commit(next);
    },
    [commit, scheduleSave],
  );

  /** Change one object. live = true while dragging (no history, saved after the drag settles). */
  const update = useCallback(
    (id: string, patch: Partial<SceneObject>, live = false) => {
      const clean: Partial<SceneObject> = { ...patch };
      if (clean.y !== undefined) clean.y = clamp(clean.y, SCENE_LIMITS.y);
      for (const k of ['sx', 'sy', 'sz'] as const) if (clean[k] !== undefined) clean[k] = clamp(clean[k]!, SCENE_LIMITS.scale);
      if (!live) for (const k of ['x', 'y', 'z', 'rotY', 'sx', 'sy', 'sz'] as const) if (clean[k] !== undefined) clean[k] = round(clean[k]!);
      apply(patchObjects(layoutRef.current, id, clean), live);
    },
    [apply],
  );

  /** Ends a drag: stores it as one undo step. */
  const endDrag = useCallback(
    (id: string, patch: Partial<SceneObject>) => update(id, patch, false),
    [update],
  );

  /** Adds `count` copies of a model in a tidy grid. Selects the last one. */
  const add = useCallback(
    (kind: ModelKind, count = 1) => {
      const n = Math.max(1, Math.min(50, Math.floor(count)));
      const room = SCENE_LIMITS.maxObjects - layoutRef.current.objects.length;
      if (!catalog?.types.some((type) => type.model_builder === kind)) return 0;
      const made = Array.from({ length: Math.min(n, Math.max(0, room)) }, (_, i) => makeObject(kind, gridSpot(kind, i, n, catalog)));
      if (!made.length) return 0;
      commit({ ...layoutRef.current, objects: [...layoutRef.current.objects, ...made] });
      setSelectedId(made[made.length - 1].id);
      return made.length;
    },
    [catalog, commit],
  );

  const remove = useCallback(
    (id: string) => {
      commit({ ...layoutRef.current, objects: layoutRef.current.objects.filter((o) => o.id !== id) });
      setSelectedId((s) => (s === id ? null : s));
    },
    [commit],
  );

  /** Copies of an object, each offset sideways by its own width. */
  const duplicate = useCallback(
    (id: string, count = 1) => {
      const src = layoutRef.current.objects.find((o) => o.id === id);
      if (!src) return 0;
      const n = Math.max(1, Math.min(50, Math.floor(count)));
      const room = SCENE_LIMITS.maxObjects - layoutRef.current.objects.length;
      const w = catalog?.types.find((type) => type.model_builder === src.kind)?.default_size.width ?? 1;
      const step = (w * src.sx + 0.3);
      const a = (src.rotY * Math.PI) / 180;
      const made: SceneObject[] = Array.from({ length: Math.min(n, Math.max(0, room)) }, (_, i) => ({
        ...src,
        id: newId(),
        locked: undefined,
        x: round(src.x + Math.cos(a) * step * (i + 1)),
        z: round(src.z - Math.sin(a) * step * (i + 1)),
      }));
      if (!made.length) return 0;
      commit({ ...layoutRef.current, objects: [...layoutRef.current.objects, ...made] });
      setSelectedId(made[made.length - 1].id);
      return made.length;
    },
    [catalog, commit],
  );

  /** Turns an object into another model, keeping its position, turn and size. */
  const changeKind = useCallback((id: string, kind: ModelKind) => update(id, { kind }), [update]);

  /** Set how many of a model there should be: adds copies of the last one, or removes from the end. */
  const setQuantity = useCallback(
    (kind: ModelKind, target: number) => {
      const l = layoutRef.current;
      const same = l.objects.filter((o) => o.kind === kind);
      const want = Math.max(0, Math.min(SCENE_LIMITS.maxObjects, Math.floor(target)));
      if (want === same.length) return;
      if (want > same.length) {
        if (same.length) duplicate(same[same.length - 1].id, want - same.length);
        else add(kind, want);
      } else {
        const drop = new Set(same.slice(want).map((o) => o.id));
        commit({ ...l, objects: l.objects.filter((o) => !drop.has(o.id)) });
        setSelectedId((s) => (s && drop.has(s) ? null : s));
      }
    },
    [add, commit, duplicate],
  );

  // ---------- built-in parts (bar, toilet, kitchen, entrance, walls, feature wall) ----------

  const partHomes = useRef<Record<string, { x: number; y: number; z: number }>>({});
  /** Called once by the 3D view: where each part was originally built. */
  const registerPartHomes = useCallback((h: Record<string, { x: number; y: number; z: number }>) => {
    partHomes.current = h;
  }, []);

  /** Where a part is now (its override, or its original place). */
  const partNow = useCallback((id: PartId): PartOverride => {
    const o = layoutRef.current.parts?.[id];
    if (o) return o;
    const h = partHomes.current[id] ?? { x: 0, y: 0, z: 0 };
    return { x: h.x, y: h.y, z: h.z, rotY: 0, sx: 1, sy: 1, sz: 1 };
  }, []);

  const updatePart = useCallback(
    (id: PartId, patch: Partial<PartOverride>, live = false) => {
      const clean: Partial<PartOverride> = { ...patch };
      if (clean.x !== undefined) clean.x = clamp(clean.x, SCENE_LIMITS.partX);
      if (clean.z !== undefined) clean.z = clamp(clean.z, SCENE_LIMITS.partZ);
      if (clean.y !== undefined) clean.y = clamp(clean.y, SCENE_LIMITS.partY);
      for (const k of ['sx', 'sy', 'sz'] as const) if (clean[k] !== undefined) clean[k] = clamp(clean[k]!, SCENE_LIMITS.scale);
      if (!live) for (const k of ['x', 'y', 'z', 'rotY', 'sx', 'sy', 'sz'] as const) if (clean[k] !== undefined) clean[k] = round(clean[k]!);
      const next: PartOverride = { ...partNow(id), ...clean };
      if (!next.hidden) delete next.hidden;
      apply({ ...layoutRef.current, parts: { ...(layoutRef.current.parts ?? {}), [id]: next } }, live);
    },
    [apply, partNow],
  );

  /** Puts a part back where the restaurant was originally built. */
  const resetPart = useCallback(
    (id: PartId) => {
      const parts = { ...(layoutRef.current.parts ?? {}) };
      delete parts[id];
      commit({ ...layoutRef.current, parts });
    },
    [commit],
  );

  const setFloor = useCallback((floor: FloorKind) => commit({ ...layoutRef.current, floor }), [commit]);

  const clearAll = useCallback(() => {
    commit({ ...layoutRef.current, objects: [] });
    setSelectedId(null);
  }, [commit]);

  return {
    layout,
    selectedId,
    select: setSelectedId,
    selected: layout.objects.find((o) => o.id === selectedId) ?? null,
    saveState,
    error,
    storage: initial.storage,
    canUndo: pastRef.current.length > 0,
    canRedo: futureRef.current.length > 0,
    undo,
    redo,
    update,
    endDrag,
    add,
    remove,
    duplicate,
    changeKind,
    setQuantity,
    setFloor,
    clearAll,
    registerPartHomes,
    partNow,
    updatePart,
    resetPart,
    saveNow: flush,
  };
}
