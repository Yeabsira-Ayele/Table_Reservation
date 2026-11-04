'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { useCatalog } from '@/providers/CatalogProvider';
import { useSceneEditor, type SaveState } from '@/hooks/useSceneEditor';
import { useTableDraft, type TablePaletteItem } from '@/hooks/useTableDraft';
import type { LoadedScene } from '@/lib/sceneApi';
import type { ViewMode } from '@/lib/types';
import type { ServerDraft } from '@/types/layout';
import type { Table } from '@/types/legacy-table';
import { SCENE_LIMITS, type EditSelection, type FloorKind, type ModelKind, type PartId, type SceneObject, type TransformMode } from '@/types/scene';
import type { ItemTypeDef } from '@/types/table';
import { SceneViewport } from './SceneViewport';
import { FLOOR_FINISHES } from '@/three/floors/finishes';

const MODE_LABEL: Record<TransformMode, string> = { translate: 'Move', rotate: 'Rotate', scale: 'Resize' };
const SAVE_LABEL: Record<SaveState, string> = {
  saved: 'All changes saved',
  dirty: 'Unsaved changes…',
  saving: 'Saving…',
  error: 'Could not save',
  conflict: 'Out of date',
};

const field = 'w-full rounded-lg border border-border bg-background px-2 py-1 text-sm';

/** A number box that only applies its value when you leave it or press Enter (so typing "1.5" is not 3 undo steps). */
function NumField({ label, value, onCommit, step = 0.05, min, max, suffix }: {
  label: string;
  value: number;
  onCommit: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(Number(value.toFixed(3)))), [value]);
  const apply = () => {
    const n = parseFloat(text);
    if (Number.isFinite(n)) onCommit(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n)));
    else setText(String(Number(value.toFixed(3))));
  };
  return (
    <label className="block text-sm">
      <span className="mb-0.5 block text-muted-foreground">{label}{suffix ? ` (${suffix})` : ''}</span>
      <input
        type="number"
        className={field}
        value={text}
        step={step}
        onChange={(e) => setText(e.target.value)}
        onBlur={apply}
        onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget.blur(), e.preventDefault())}
      />
    </label>
  );
}

function KindSelect({ value, onChange, id, types }: { value: ModelKind; onChange: (k: ModelKind) => void; id?: string; types: ItemTypeDef[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, ItemTypeDef[]>();
    for (const type of types) m.set(type.category, [...(m.get(type.category) ?? []), type]);
    return [...m];
  }, [types]);
  return (
    <select id={id} className={field} value={value} onChange={(e) => onChange(e.target.value as ModelKind)}>
      {groups.map(([category, items]) => (
        <optgroup key={category} label={category.toLowerCase().replaceAll('_', ' ')}>
          {items.map((type) => <option key={type.typeKey} value={type.modelBuilder}>{type.label}</option>)}
        </optgroup>
      ))}
    </select>
  );
}

type Props = {
  loaded: LoadedScene;
  published: Table[];
  tableVersion: string;
  serverDraft: ServerDraft | null;
  onPublished: (message: string) => void;
};

export function SceneEditor({ loaded, published, tableVersion, serverDraft, onPublished }: Props) {
  const { catalog } = useCatalog();
  const types = catalog ?? [];
  const ed = useSceneEditor(loaded, catalog);
  const td = useTableDraft({ published, version: tableVersion, serverDraft, onPublished });
  const tablePalette: TablePaletteItem[] = types
    .filter((type) => type.category === 'SEATING')
    .map((type) => ({
      id: type.typeKey,
      label: type.label,
      seats: type.defaultChairs ?? type.minChairs ?? 1,
      shape: type.shape ?? 'rect',
      category: type.typeKey,
      width: type.defaultSize.width,
      depth: type.defaultSize.depth,
    }));
  const { layout, selected } = ed;
  const [selPart, setSelPart] = useState<PartId | null>(null);

  // One selection for everything: a decor object, a built-in part, or a table.
  const selection: EditSelection = ed.selectedId
    ? { kind: 'object', id: ed.selectedId }
    : selPart
      ? { kind: 'part', id: selPart }
      : td.selected
        ? { kind: 'table', id: td.selected.def.id }
        : null;
  const pick = (sel: EditSelection) => {
    ed.select(sel?.kind === 'object' ? sel.id : null);
    setSelPart(sel?.kind === 'part' ? sel.id : null);
    td.selectTableId(sel?.kind === 'table' ? sel.id : null);
  };
  // Adding or duplicating an object selects it: drop any other selection.
  useEffect(() => {
    if (ed.selectedId) {
      setSelPart(null);
      td.selectKey(null);
    }
  }, [ed.selectedId]); // eslint-disable-line react-hooks/exhaustive-deps
  const part = selPart ? ed.partNow(selPart) : null;
  const table = td.selected;

  const [mode, setMode] = useState<TransformMode>('translate');
  const [view, setView] = useState<ViewMode>('3d');
  const [addCount, setAddCount] = useState(1);
  const [copies, setCopies] = useState(1);
  const [lockRatio, setLockRatio] = useState(true);
  const [note, setNote] = useState<string | null>(null);

  const counts = useMemo(() => {
    const m = new Map<ModelKind, number>();
    for (const o of layout.objects) m.set(o.kind, (m.get(o.kind) ?? 0) + 1);
    return m;
  }, [layout.objects]);
  const typeByBuilder = useMemo(
    () => new Map(types.map((type) => [type.modelBuilder, type])),
    [types],
  );

  const nameOf = (o: SceneObject) => {
    const n = layout.objects.filter((x) => x.kind === o.kind);
    return `${typeByBuilder.get(o.kind)?.label ?? o.kind} #${n.indexOf(o) + 1}`;
  };

  // ---------- keyboard ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? ed.redo() : ed.undo(); return; }
      if (mod && k === 'y') { e.preventDefault(); ed.redo(); return; }
      if (mod && k === 'd' && selected) { e.preventDefault(); ed.duplicate(selected.id, 1); return; }
      if (k === 'escape') return pick(null);
      if (k === 'w') return setMode('translate');
      if (k === 'e') return setMode('rotate');
      if (k === 'r') return setMode('scale');
      const step = e.shiftKey ? 0.25 : 0.05;
      const moves: Record<string, [number, number]> = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
      if (selPart && moves[k]) {
        e.preventDefault();
        const p = ed.partNow(selPart);
        return ed.updatePart(selPart, { x: p.x + moves[k][0], z: p.z + moves[k][1] });
      }
      if (td.selected && !selected) {
        const t = td.selected;
        if (k === 'delete' || k === 'backspace') { e.preventDefault(); return td.remove(t.key); }
        if (moves[k]) { e.preventDefault(); return void td.setPosition(t.key, { x: t.def.x + (moves[k][0] ? Math.sign(moves[k][0]) * 0.25 : 0), z: t.def.z + (moves[k][1] ? Math.sign(moves[k][1]) * 0.25 : 0) }); }
        return;
      }
      if (!selected || selected.locked) return;
      if (k === 'delete' || k === 'backspace') { e.preventDefault(); return ed.remove(selected.id); }
      if (moves[k]) { e.preventDefault(); ed.update(selected.id, { x: selected.x + moves[k][0], z: selected.z + moves[k][1] }); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ed, td, selected, selPart]);

  const addMany = (kind: ModelKind) => {
    const made = ed.add(kind, addCount);
    setNote(made === 0 ? `The scene is full (${SCENE_LIMITS.maxObjects} objects).` : made < addCount ? `Only ${made} fit: the scene limit is ${SCENE_LIMITS.maxObjects}.` : null);
  };

  const setSize = (axis: 'sx' | 'sy' | 'sz', v: number) => {
    if (!selected) return;
    if (lockRatio) {
      const f = v / selected[axis];
      ed.update(selected.id, { sx: selected.sx * f, sy: selected.sy * f, sz: selected.sz * f });
    } else ed.update(selected.id, { [axis]: v });
  };

  return (
    <div className="space-y-3">
      {ed.storage === 'browser' && (
        <p role="status" className="rounded-xl bg-danger/15 px-4 py-2 text-sm text-danger">
          The server has no /scene routes yet, so this layout is saved in this browser only and customers will not see it.
          Add the backend module from the <code>backend/scene</code> folder to share it.
        </p>
      )}
      {ed.error && (
        <p role="alert" className="flex flex-wrap items-center gap-3 rounded-xl bg-danger/15 px-4 py-2 text-sm text-danger">
          {ed.error}
          {ed.saveState === 'error' && <Button size="sm" variant="outline" onClick={() => void ed.saveNow()}>Try again</Button>}
          {ed.saveState === 'conflict' && <Button size="sm" variant="outline" onClick={() => window.location.reload()}>Reload</Button>}
        </p>
      )}
      {note && <p role="status" className="rounded-xl bg-soft px-4 py-2 text-sm text-muted-foreground">{note}</p>}

      <div className="grid gap-4 xl:grid-cols-[1fr_21rem]">
        {/* ---------- 3D view ---------- */}
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {(['translate', 'rotate', 'scale'] as const).map((m) => (
              <Button key={m} size="sm" variant={mode === m ? undefined : 'outline'} onClick={() => setMode(m)} aria-pressed={mode === m}>
                {MODE_LABEL[m]}
              </Button>
            ))}
            <Button size="sm" variant="outline" onClick={() => setView(view === '3d' ? 'plan' : '3d')}>{view === '3d' ? 'Top view' : '3D view'}</Button>
            <span className="grow" />
            <Button size="sm" variant="outline" onClick={ed.undo} disabled={!ed.canUndo}>Undo</Button>
            <Button size="sm" variant="outline" onClick={ed.redo} disabled={!ed.canRedo}>Redo</Button>
            <span aria-live="polite" className={`text-sm ${ed.saveState === 'saved' ? 'text-muted-foreground' : ed.saveState === 'dirty' || ed.saveState === 'saving' ? 'text-foreground' : 'text-danger'}`}>
              {SAVE_LABEL[ed.saveState]}
            </span>
          </div>
          <div className="relative h-[72vh] min-h-[480px] w-full overflow-hidden rounded-2xl border border-border bg-black">
            <SceneViewport
              tables={td.defs}
              tablesRevision={td.revision}
              objects={layout.objects}
              parts={layout.parts}
              floor={layout.floor}
              selection={selection}
              mode={mode}
              view={view}
              onPick={pick}
              onReady={ed.registerPartHomes}
              onChange={(sel, patch, final) => {
                if (sel.kind === 'object') return final ? ed.endDrag(sel.id, patch) : ed.update(sel.id, patch, true);
                if (sel.kind === 'part') return ed.updatePart(sel.id, patch, !final);
                if (final) td.dropTable(sel.id, patch); // tables are checked and saved when you let go
              }}
            />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Click anything (a chair, a table, the bar, the toilet…), then drag the arrows. W move · E rotate · R resize · arrow keys nudge (Shift = bigger steps) · Ctrl+D duplicate · Delete remove · Ctrl+Z undo.
          </p>
        </div>

        {/* ---------- side panel ---------- */}
        <aside className="space-y-4">
          <Card className="p-3">
            <CardTitle className="!mb-2 text-base">Selected</CardTitle>
            {part && selPart ? (
              <div className="space-y-3">
                <p className="text-sm font-medium">{selPart}</p>
                <div className="grid grid-cols-3 gap-2">
                  <NumField label="X" suffix="m" value={part.x} onCommit={(v) => ed.updatePart(selPart, { x: v })} />
                  <NumField label="Height" suffix="m" value={part.y} onCommit={(v) => ed.updatePart(selPart, { y: v })} />
                  <NumField label="Z" suffix="m" value={part.z} onCommit={(v) => ed.updatePart(selPart, { z: v })} />
                </div>
                <NumField label="Turn" suffix="°" step={5} value={part.rotY} onCommit={(v) => ed.updatePart(selPart, { rotY: v })} />
                <div className="grid grid-cols-3 gap-2">
                  <NumField label="Width ×" value={part.sx} min={SCENE_LIMITS.scale[0]} max={SCENE_LIMITS.scale[1]} onCommit={(v) => ed.updatePart(selPart, lockRatio ? { sx: v, sy: part.sy * (v / part.sx), sz: part.sz * (v / part.sx) } : { sx: v })} />
                  <NumField label="Height ×" value={part.sy} min={SCENE_LIMITS.scale[0]} max={SCENE_LIMITS.scale[1]} onCommit={(v) => ed.updatePart(selPart, lockRatio ? { sy: v, sx: part.sx * (v / part.sy), sz: part.sz * (v / part.sy) } : { sy: v })} />
                  <NumField label="Depth ×" value={part.sz} min={SCENE_LIMITS.scale[0]} max={SCENE_LIMITS.scale[1]} onCommit={(v) => ed.updatePart(selPart, lockRatio ? { sz: v, sx: part.sx * (v / part.sz), sy: part.sy * (v / part.sz) } : { sz: v })} />
                </div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} /> Keep proportions when resizing</label>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => ed.updatePart(selPart, { rotY: part.rotY + 90 })}>Turn 90°</Button>
                  <Button size="sm" variant="outline" onClick={() => ed.updatePart(selPart, { hidden: !part.hidden })}>{part.hidden ? 'Show' : 'Hide'}</Button>
                  <Button size="sm" variant="outline" onClick={() => ed.resetPart(selPart)} disabled={!layout.parts?.[selPart]}>Put back</Button>
                </div>
              </div>
            ) : table ? (
              <div className="space-y-3">
                <p className="text-sm font-medium">{table.name} <span className="font-normal text-muted-foreground">· {table.def.cap} seats · {table.def.shape === 'round' ? 'round' : 'rectangular'}{table.table_id === null ? ' · new' : ''}</span></p>
                <div className="grid grid-cols-3 gap-2">
                  <NumField label="X" suffix="m" step={0.25} value={table.def.x} onCommit={(v) => void td.setPosition(table.key, { x: v })} />
                  <NumField label="Z" suffix="m" step={0.25} value={table.def.z} onCommit={(v) => void td.setPosition(table.key, { z: v })} />
                  <NumField label="Turn" suffix="°" step={15} value={table.def.rot ?? 0} onCommit={(v) => void td.setPosition(table.key, { rot: ((Math.round(v) % 360) + 360) % 360 })} />
                </div>
                {td.issueOf(table.key) && <p role="alert" className="text-sm text-danger">{td.issueOf(table.key)}</p>}
                <p className="text-sm text-muted-foreground">The chairs move and turn with the table. Customers see changes after you publish the tables.</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => td.rotate(table.key, 90)}>Turn 90°</Button>
                  <Button size="sm" variant="danger" onClick={() => td.remove(table.key)}>Remove</Button>
                </div>
              </div>
            ) : selected ? (
              <div className="space-y-3">
                <div>
                  <label htmlFor="kind" className="mb-0.5 block text-sm text-muted-foreground">Model</label>
                  <KindSelect id="kind" value={selected.kind} onChange={(k) => ed.changeKind(selected.id, k)} types={types} />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <NumField label="X" suffix="m" value={selected.x} onCommit={(v) => ed.update(selected.id, { x: v })} />
                  <NumField label="Height" suffix="m" value={selected.y} onCommit={(v) => ed.update(selected.id, { y: v })} />
                  <NumField label="Z" suffix="m" value={selected.z} onCommit={(v) => ed.update(selected.id, { z: v })} />
                </div>
                <NumField label="Turn" suffix="°" step={5} value={selected.rotY} onCommit={(v) => ed.update(selected.id, { rotY: v })} />
                <div className="grid grid-cols-3 gap-2">
                  <NumField label="Width ×" value={selected.sx} min={SCENE_LIMITS.scale[0]} max={SCENE_LIMITS.scale[1]} onCommit={(v) => setSize('sx', v)} />
                  <NumField label="Height ×" value={selected.sy} min={SCENE_LIMITS.scale[0]} max={SCENE_LIMITS.scale[1]} onCommit={(v) => setSize('sy', v)} />
                  <NumField label="Depth ×" value={selected.sz} min={SCENE_LIMITS.scale[0]} max={SCENE_LIMITS.scale[1]} onCommit={(v) => setSize('sz', v)} />
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={lockRatio} onChange={(e) => setLockRatio(e.target.checked)} /> Keep proportions when resizing
                </label>
                <div className="flex flex-wrap items-end gap-2">
                  <div className="w-20"><NumField label="Copies" step={1} min={1} max={50} value={copies} onCommit={(v) => setCopies(Math.round(v))} /></div>
                  <Button size="sm" variant="outline" onClick={() => ed.duplicate(selected.id, copies)}>Duplicate</Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => ed.update(selected.id, { rotY: selected.rotY + 90 })}>Turn 90°</Button>
                  <Button size="sm" variant="outline" onClick={() => ed.update(selected.id, { locked: !selected.locked })}>{selected.locked ? 'Unlock' : 'Lock'}</Button>
                  <Button size="sm" variant="outline" onClick={() => ed.update(selected.id, { hidden: !selected.hidden })}>{selected.hidden ? 'Show' : 'Hide'}</Button>
                  <Button size="sm" variant="danger" onClick={() => ed.remove(selected.id)}>Remove</Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Click anything in the 3D view, or pick it from the lists below.</p>
            )}
          </Card>

          <Card className="p-3">
            <CardTitle className="!mb-1 text-base">Add</CardTitle>
            <div className="mb-2 w-28"><NumField label="How many" step={1} min={1} max={50} value={addCount} onCommit={(v) => setAddCount(Math.round(v))} /></div>
            {[...new Set(types.map((type) => type.category))].map((cat) => (
              <div key={cat} className="mb-2">
                <h4 className="mb-1 text-sm font-medium">{cat.toLowerCase().replaceAll('_', ' ')}</h4>
                <ul className="space-y-1">
                  {types.filter((type) => type.category === cat).map((type) => (
                    <li key={type.typeKey}>
                      <button type="button" onClick={() => addMany(type.modelBuilder)} className="flex w-full items-center justify-between rounded-lg border border-border bg-background px-2 py-1 text-left text-sm hover:bg-soft">
                        <span>{type.label}</span><span aria-hidden>+{addCount}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Card>

          <Card className="p-3">
            <CardTitle className="!mb-1 text-base">Quantities</CardTitle>
            {counts.size === 0 ? <p className="text-sm text-muted-foreground">Nothing added yet.</p> : (
              <ul className="space-y-1">
                {[...counts.keys()].map((k) => (
                  <li key={k} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">{typeByBuilder.get(k)?.label ?? k}</span>
                    <span className="flex items-center gap-1">
                      <Button size="sm" variant="outline" aria-label={`One fewer ${typeByBuilder.get(k)?.label ?? k}`} onClick={() => ed.setQuantity(k, (counts.get(k) ?? 0) - 1)}>−</Button>
                      <span className="w-6 text-center">{counts.get(k)}</span>
                      <Button size="sm" variant="outline" aria-label={`One more ${typeByBuilder.get(k)?.label ?? k}`} onClick={() => ed.setQuantity(k, (counts.get(k) ?? 0) + 1)}>+</Button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-3">
            <CardTitle className="!mb-1 text-base">Restaurant parts</CardTitle>
            <p className="mb-2 text-sm text-muted-foreground">The original bar, toilet, kitchen and walls. Click one to move, turn, resize or hide it.</p>
            <ul className="space-y-1">
              {Object.keys(layout.parts ?? {}).map((id) => (
                <li key={id}>
                  <button type="button" onClick={() => pick({ kind: 'part', id })} className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2 py-1 text-left text-sm ${selPart === id ? 'border-primary bg-soft' : 'border-border bg-background hover:bg-soft'}`}>
                    <span className="truncate">{id}</span>
                    <span className="shrink-0 text-muted-foreground">{layout.parts?.[id]?.hidden ? 'hidden' : layout.parts?.[id] ? 'changed' : ''}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted-foreground">Note: where tables are allowed to go (the bar, kitchen and wall areas) still follows the original positions.</p>
          </Card>

          <Card className="p-3">
            <CardTitle className="!mb-1 text-base">Tables and their chairs</CardTitle>
            <p className="mb-2 text-sm text-muted-foreground">
              {td.state === 'published' && 'Matches what customers see.'}
              {td.state === 'saving' && 'Saving your draft…'}
              {td.state === 'draft' && 'Draft saved. Only you see it until you publish.'}
              {td.state === 'error' && 'Could not save the draft.'}
            </p>
            {td.note && <p role="status" className={`mb-2 rounded-lg px-2 py-1 text-sm ${td.note.warn ? 'bg-danger/15 text-danger' : 'bg-soft text-muted-foreground'}`}>{td.note.text}</p>}
            {td.failure && (
              <div role="alert" className="mb-2 rounded-lg bg-danger/15 px-2 py-1 text-sm text-danger">
                <p>{td.failure.message}</p>
                {td.failure.problems?.map((p, i) => (
                  <p key={i}>{typeof p === 'string' ? p : `${p.itemName}: ${p.issue}`}</p>
                ))}
                {td.failure.blockingBookings?.map((b, i) => (
                  <p key={i}>{b.itemName} is booked on {b.date} {b.startTime}–{b.endTime} ({b.guestName}).</p>
                ))}
              </div>
            )}
            <div className="mb-2 grid grid-cols-2 gap-1">
              {tablePalette.map((p) => <Button key={p.id} size="sm" variant="outline" onClick={() => td.add(p)}>+ {p.label}</Button>)}
            </div>
            {td.removedTables.length > 0 && (
              <ul className="mb-2 space-y-1 text-sm">
                {td.removedTables.map((t) => (
                  <li key={t.key} className="flex items-center justify-between"><span>{t.name} (removed)</span><Button size="sm" variant="outline" onClick={() => t.table_id !== null && td.putBack(t.table_id)}>Put back</Button></li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={td.undo} disabled={!td.canUndo || !!td.busy}>Undo</Button>
              <Button size="sm" variant="outline" onClick={() => window.confirm('Throw away your table changes? The published layout is not affected.') && void td.discard()} disabled={!td.dirty || !!td.busy}>Discard</Button>
              <Button size="sm" onClick={() => window.confirm(`Customers will see these table changes straight away (${td.changes.added} added, ${td.changes.moved} moved, ${td.changes.removed} removed). Publish?`) && void td.publish()} disabled={!td.dirty || !!td.busy}>{td.busy === 'publish' ? 'Publishing…' : 'Publish tables'}</Button>
            </div>
          </Card>

          <Card className="p-3">
            <CardTitle className="!mb-1 text-base">All objects ({layout.objects.length})</CardTitle>
            <ul className="max-h-60 space-y-1 overflow-y-auto">
              {layout.objects.map((o) => (
                <li key={o.id}>
                  <button type="button" onClick={() => pick({ kind: 'object', id: o.id })} className={`flex w-full items-center justify-between rounded-lg border px-2 py-1 text-left text-sm ${o.id === ed.selectedId ? 'border-primary bg-soft' : 'border-border bg-background hover:bg-soft'}`}>
                    <span className="truncate">{nameOf(o)}</span>
                    <span className="text-muted-foreground">{o.locked ? 'locked ' : ''}{o.hidden ? 'hidden' : ''}</span>
                  </button>
                </li>
              ))}
            </ul>
            {layout.objects.length > 0 && <Button className="mt-2" size="sm" variant="outline" onClick={() => window.confirm('Remove every object you added? You can undo this.') && ed.clearAll()}>Remove all</Button>}
          </Card>

          <Card className="p-3">
            <CardTitle className="!mb-1 text-base">Floor finish</CardTitle>
            <select className={field} value={layout.floor} onChange={(e) => ed.setFloor(e.target.value as FloorKind)} aria-label="Floor finish">
              {FLOOR_FINISHES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </Card>
        </aside>
      </div>
    </div>
  );
}
