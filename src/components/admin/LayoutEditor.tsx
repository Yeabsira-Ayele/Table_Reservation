'use client';

import { useEffect, useMemo, useRef, useState, type DragEvent, type PointerEvent } from 'react';
import { UnifiedLayoutRenderer } from '@/components/UnifiedLayoutViewer';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { humanizeApiError } from '@/lib/api';
import { setItemAvailability } from '@/lib/itemsApi';
import { readableLayoutProblem } from '@/lib/layoutMessages';
import { descendantsOf } from '@/lib/roomEditor';
import { readWaiterProps, waitressPatrolRouteAtZ } from '@/lib/waiterProps';
import { worldPosition } from '@/lib/threeLib/room';
import { useCatalog } from '@/providers/CatalogProvider';
import { useRoomEditorContext, type RoomEditorState } from '@/providers/RoomEditorProvider';
import { FLOOR_FINISHES } from '@/three/floors/finishes';
import type { LayoutProblem } from '@/types/layout';
import { BOOKABLE_CATEGORIES, type Item, type ItemStatus, type ItemTypeDef, type WaiterProps, type WaiterRoutePoint } from '@/types/table';

type Props = {
  view?: 'plan' | '3d';
  onAvailabilityChanged?: (item: Item) => void;
};

const fieldClass = 'w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm';
const isBookable = (item: Item) => BOOKABLE_CATEGORIES.includes(item.category as (typeof BOOKABLE_CATEGORIES)[number]);

function NumberField({
  label,
  value,
  min,
  max,
  step = 0.1,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted-foreground">{label}</span>
      <input
        className={fieldClass}
        type="number"
        step={step}
        value={value}
        min={min}
        max={max}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (Number.isFinite(next)) onChange(next);
        }}
      />
    </label>
  );
}

function OutlinerNode({
  item,
  childrenByParent,
  selectedId,
  statusOf,
  problemsByItem,
  allItems,
  onSelect,
}: {
  item: Item;
  childrenByParent: ReadonlyMap<string, Item[]>;
  selectedId: string | null;
  statusOf: (item: Item) => ItemStatus;
  problemsByItem: ReadonlyMap<string, LayoutProblem[]>;
  allItems: readonly Item[];
  onSelect: (id: string) => void;
}) {
  const children = childrenByParent.get(item.id) ?? [];
  return (
    <li>
      <button
        type="button"
        className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${selectedId === item.id ? 'bg-accent/15 text-foreground' : 'hover:bg-soft'}`}
        aria-current={selectedId === item.id ? 'true' : undefined}
        onClick={() => onSelect(item.id)}
      >
        <span className="min-w-0 flex-1 truncate">{item.name || '(unnamed item)'}</span>
        {isBookable(item) && <span className="rounded-full bg-soft px-1.5 py-0.5 text-[10px]">Bookable</span>}
        {isBookable(item) && statusOf(item) === 'UNAVAILABLE' &&
          <span className="rounded-full bg-danger/15 px-1.5 py-0.5 text-[10px] text-danger">Unavailable</span>}
      </button>
      {problemsByItem.get(item.id)?.map((problem) => (
        <p key={problem.issue} className="ml-2 truncate text-xs text-danger" title={readableLayoutProblem(problem, allItems)}>{readableLayoutProblem(problem, allItems)}</p>
      ))}
      {children.length > 0 && (
        <ul className="ml-4 border-l border-border pl-2">
          {children.map((child) => (
            <OutlinerNode
              key={child.id}
              item={child}
              childrenByParent={childrenByParent}
              selectedId={selectedId}
              statusOf={statusOf}
              problemsByItem={problemsByItem}
              allItems={allItems}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function Inspector({
  item,
  definition,
  allItems,
  status,
  problems,
  busy,
  availabilityEnabled,
  onPatch,
  onAvailability,
  onDelete,
}: {
  item: Item | null;
  definition: ItemTypeDef | undefined;
  allItems: readonly Item[];
  status: ItemStatus;
  problems: LayoutProblem[];
  busy: boolean;
  availabilityEnabled: boolean;
  onPatch: (patch: Partial<Item>) => void;
  onAvailability: (status: ItemStatus) => void;
  onDelete: () => void;
}) {
  if (!item) return <p className="text-sm text-muted-foreground">Select an item in the plan, 3D view, or outliner.</p>;
  const child = item.parentId !== null;
  const dimensionFields = [
    ['width', item.width],
    ['depth', item.depth],
    ['height', item.height],
  ] as const;
  const waiterProps = item.typeKey === 'waiter' ? readWaiterProps(item.props) : null;
  const patchWaiterProps = (patch: Partial<WaiterProps>) => {
    const current = item.props && typeof item.props === 'object' && !Array.isArray(item.props)
      ? item.props as Record<string, unknown>
      : {};
    onPatch({ props: { ...current, ...patch } });
  };
  const patchRoutePoint = (index: number, patch: Partial<WaiterRoutePoint>) => {
    if (!waiterProps) return;
    patchWaiterProps({
      route: waiterProps.route.map((point, pointIndex) =>
        pointIndex === index ? { ...point, ...patch } : point,
      ),
    });
  };
  return (
    <div className="space-y-3">
      <h3 className="font-medium">{definition?.label ?? item.typeKey}</h3>
      {problems.map((problem, index) => (
        <p key={`${problem.issue}-${index}`} role="alert" className="rounded-md bg-danger/10 px-2 py-1 text-xs text-danger">{readableLayoutProblem(problem, allItems)}</p>
      ))}
      {child ? (
        <p className="text-xs text-muted-foreground">This generated child stays attached to its parent. You can customize its variant and colour.</p>
      ) : (
        <>
          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">Name</span>
            <Input value={item.name} onChange={(event) => onPatch({ name: event.target.value })} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            {dimensionFields.map(([dimension, value]) => (
              <NumberField
                key={dimension}
                label={`${dimension[0]!.toUpperCase()}${dimension.slice(1)} (m)`}
                value={value}
                min={definition?.minSize[dimension]}
                max={definition?.maxSize[dimension]}
                onChange={(next) => onPatch({ [dimension]: next })}
              />
            ))}
          </div>
          {(definition?.minChairs !== undefined || definition?.maxChairs !== undefined) && item.chairCount !== null && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm">Chairs</span>
              <div className="flex items-center gap-2">
                <Button type="button" size="sm" variant="outline" aria-label="Fewer chairs" disabled={item.chairCount <= (definition.minChairs ?? 0)} onClick={() => onPatch({ chairCount: item.chairCount! - 1 })}>−</Button>
                <span aria-live="polite" className="min-w-6 text-center">{item.chairCount}</span>
                <Button type="button" size="sm" variant="outline" aria-label="More chairs" disabled={item.chairCount >= (definition.maxChairs ?? Number.MAX_SAFE_INTEGER)} onClick={() => onPatch({ chairCount: item.chairCount! + 1 })}>+</Button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <NumberField label="X" value={item.posX} onChange={(posX) => onPatch({ posX })} />
            <NumberField label="Z" value={item.posZ} onChange={(posZ) => onPatch({ posZ })} />
            <NumberField label="Rotation" value={item.rotation} step={1} onChange={(rotation) => onPatch({ rotation })} />
          </div>
        </>
      )}
      {definition?.variants && definition.variants.length > 0 && (
        <label className="block text-sm">
          <span className="mb-1 block text-muted-foreground">Variant</span>
          <select className={fieldClass} value={item.variant ?? ''} onChange={(event) => {
            const variant = event.target.value || null;
            const componentId = definition.variants?.find((option) => option.key === variant)?.componentId
              ?? definition.componentId;
            const props: Record<string, unknown> = item.props && typeof item.props === 'object' && !Array.isArray(item.props)
              ? { ...item.props as Record<string, unknown> }
              : {};
            if (componentId) props.componentId = componentId;
            else delete props.componentId;
            onPatch({ variant, props: Object.keys(props).length ? props : null });
          }}>
            <option value="">Default</option>
            {definition.variants.map((variant) => <option key={variant.key} value={variant.key}>{variant.label}</option>)}
          </select>
        </label>
      )}
      <label className="block text-sm">
        <span className="mb-1 block text-muted-foreground">Colour</span>
        <Input aria-label="Item colour" value={item.color ?? ''} placeholder="#9a6b3f" onChange={(event) => onPatch({ color: event.target.value || null })} />
      </label>
      {waiterProps && (
        <fieldset className="space-y-3 rounded-lg border border-border p-3">
          <legend className="px-1 text-sm font-medium">Waitress behavior</legend>
          <label className="block text-sm">
            <span className="mb-1 block text-muted-foreground">Behavior</span>
            <select
              className={fieldClass}
              value={waiterProps.behavior}
              onChange={(event) => patchWaiterProps({ behavior: event.target.value as WaiterProps['behavior'] })}
            >
              <option value="stand">Stand</option>
              <option value="wander">Wander</option>
              <option value="patrol">Patrol</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="Speed (m/s)" min={0} value={waiterProps.speed} onChange={(speed) => patchWaiterProps({ speed })} />
            <NumberField label="Wander radius (m)" min={0} value={waiterProps.wanderRadius} onChange={(wanderRadius) => patchWaiterProps({ wanderRadius })} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm">Patrol route (room coordinates)</span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => patchWaiterProps({
                    route: waitressPatrolRouteAtZ(item.posZ),
                    behavior: 'patrol',
                  })}
                >X 0.56 to 4</Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => patchWaiterProps({
                    route: [...waiterProps.route, { x: item.posX, z: item.posZ, pause: 0 }],
                  })}
                >Add point</Button>
              </div>
            </div>
            {waiterProps.route.map((point, index) => (
              <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-1">
                <NumberField label={`Point ${index + 1} X`} value={point.x} onChange={(x) => patchRoutePoint(index, { x })} />
                <NumberField label={`Point ${index + 1} Z`} value={point.z} onChange={(z) => patchRoutePoint(index, { z })} />
                <NumberField label="Pause (s)" min={0} value={point.pause} step={0.5} onChange={(pause) => patchRoutePoint(index, { pause })} />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={`Remove route point ${index + 1}`}
                  onClick={() => patchWaiterProps({
                    route: waiterProps.route.filter((_, pointIndex) => pointIndex !== index),
                  })}
                >Remove</Button>
              </div>
            ))}
            {waiterProps.behavior === 'patrol' && waiterProps.route.length === 0 && (
              <p className="text-xs text-muted-foreground">Add at least one route point to start patrolling.</p>
            )}
          </div>
        </fieldset>
      )}
      {isBookable(item) && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border p-2">
          <div>
            <p className="text-sm font-medium">Bookable now</p>
            <p className="text-xs text-muted-foreground">{availabilityEnabled ? 'Availability changes immediately and does not require publishing.' : 'Availability can be managed after this item is published.'}</p>
          </div>
          <Button type="button" size="sm" variant={status === 'AVAILABLE' ? 'outline' : undefined} disabled={busy || !availabilityEnabled} onClick={() => onAvailability(status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE')}>
            {status === 'AVAILABLE' ? 'Mark unavailable' : 'Mark available'}
          </Button>
        </div>
      )}
      {!child && <Button type="button" size="sm" variant="danger" onClick={onDelete}>Delete item</Button>}
    </div>
  );
}

export function LayoutEditor({ view = 'plan', onAvailabilityChanged }: Props) {
  const { catalog, error: catalogError, retry } = useCatalog();
  const { editor, loading, error: editorError, reload } = useRoomEditorContext();
  if (!editor) {
    return loading
      ? <p role="status" className="rounded-lg bg-soft p-4 text-sm">Loading room editor…</p>
      : <div role="alert" className="rounded-lg bg-danger/10 p-4 text-sm text-danger">{editorError ?? catalogError ?? 'Room editor is unavailable.'} <button type="button" className="ml-2 underline" onClick={reload}>Reload</button></div>;
  }
  return <ReadyLayoutEditor view={view} editor={editor} catalog={catalog ?? []} catalogError={catalogError} retryCatalog={retry} onAvailabilityChanged={onAvailabilityChanged} />;
}

function ReadyLayoutEditor({ view, editor, catalog, catalogError, retryCatalog, onAvailabilityChanged }: {
  view: 'plan' | '3d';
  editor: RoomEditorState;
  catalog: ItemTypeDef[];
  catalogError: string | null;
  retryCatalog: () => void;
  onAvailabilityChanged?: (item: Item) => void;
}) {
  const [search, setSearch] = useState('');
  const [shapeFilter, setShapeFilter] = useState<'all' | 'round' | 'rect'>('all');
  const [deleteTarget, setDeleteTarget] = useState<Item | null>(null);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState(view);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [dragPreview, setDragPreview] = useState<{ id: string; x: number; z: number } | null>(null);
  const dragOrigin = useRef<{ id: string; dx: number; dz: number } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const types = catalog;
  const childTypeKeys = useMemo(
    () => new Set(types.flatMap((type) => type.childTemplate?.map((child) => child.typeKey) ?? [])),
    [types],
  );
  const addableTypes = types.filter((type) => type.category !== 'SEAT' && !childTypeKeys.has(type.typeKey));
  const waitressAlreadyAdded = editor.items.some((item) => item.typeKey === 'waiter');
  const groupedTypes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const groups = new Map<string, ItemTypeDef[]>();
    for (const type of addableTypes) {
      if (shapeFilter !== 'all' && (type.shape ?? 'rect') !== shapeFilter) continue;
      if (query && !`${type.label} ${type.typeKey} ${type.category}`.toLocaleLowerCase().includes(query)) continue;
      groups.set(type.category, [...(groups.get(type.category) ?? []), type]);
    }
    return [...groups];
  }, [addableTypes, search, shapeFilter]);
  const byId = useMemo(() => new Map(editor.items.map((item) => [item.id, item])), [editor.items]);
  const previewItems = useMemo(
    () => editor.items.map((item) => item.typeKey === 'horn-chair-table' ? { ...item, chairCount: 0, shape: 'rect' } : item),
    [editor.items],
  );
  const childrenByParent = useMemo(() => {
    const children = new Map<string, Item[]>();
    for (const item of editor.items) {
      if (!item.parentId) continue;
      children.set(item.parentId, [...(children.get(item.parentId) ?? []), item]);
    }
    return children;
  }, [editor.items]);
  const typeByKey = useMemo(() => new Map(types.map((type) => [type.typeKey, type])), [types]);
  const statusOf = (item: Item): ItemStatus => item.status ?? 'AVAILABLE';
  const selectedType = editor.selected ? typeByKey.get(editor.selected.typeKey) : undefined;
  const childNames = deleteTarget ? descendantsOf(editor.items, deleteTarget.id).map((item) => item.name) : [];
  const selectedProblems = editor.selected ? editor.problemsByItem.get(editor.selected.id) ?? [] : [];
  const addType = (type: ItemTypeDef, position?: { posX: number; posZ: number }) => {
    const id = editor.addItem(type, position);
    if (id && type.childTemplate?.length) void editor.save();
    return id;
  };
  const addPanel = (
    <>
      <Input type="search" aria-label="Search item types" placeholder="Search catalog" value={search} onChange={(event) => setSearch(event.target.value)} />
      <label className="mt-3 block text-sm">
        <span className="mb-1 block text-muted-foreground">Shape</span>
        <select
          className={fieldClass}
          value={shapeFilter}
          onChange={(event) => setShapeFilter(event.target.value as 'all' | 'round' | 'rect')}
        >
          <option value="all">All shapes</option>
          <option value="rect">Rectangular</option>
          <option value="round">Round</option>
        </select>
      </label>
      <div className="mt-3 max-h-80 space-y-3 overflow-auto">
        {groupedTypes.map(([category, categoryTypes]) => (
          <div key={category}>
            <h3 className="mb-1 text-xs font-semibold uppercase text-muted-foreground">{category.replaceAll('_', ' ')}</h3>
            <ul className="space-y-1">
              {categoryTypes.map((type) => (
                <li key={type.typeKey}>
                  <button
                    type="button"
                    draggable={type.typeKey !== 'waiter' || !waitressAlreadyAdded}
                    disabled={type.typeKey === 'waiter' && waitressAlreadyAdded}
                    onDragStart={(event) => {
                      if (type.typeKey === 'waiter' && waitressAlreadyAdded) {
                        event.preventDefault();
                        return;
                      }
                      event.dataTransfer.setData('text/plain', type.typeKey);
                    }}
                    onClick={() => {
                      if (type.typeKey === 'waiter' && waitressAlreadyAdded) return;
                      addType(type);
                      setAddPanelOpen(false);
                    }}
                    className="min-h-11 w-full rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50"
                  >+ {type.label}{type.typeKey === 'waiter' && waitressAlreadyAdded ? ' (already added)' : ''}</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {groupedTypes.length === 0 && <p className="text-sm text-muted-foreground">No matching item types.</p>}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Drag a type onto the 2D plan or choose it to place near the room centre.</p>
    </>
  );
  const selectFromOutliner = (id: string) => {
    editor.select(id);
    if (window.matchMedia('(max-width: 1279px)').matches) setInspectorOpen(true);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable) return;
      const key = event.key.toLowerCase();
      const modifier = event.ctrlKey || event.metaKey;
      if (modifier && key === 'z') {
        event.preventDefault();
        if (event.shiftKey) editor.redo();
        else editor.undo();
        return;
      }
      if (modifier && key === 'y') {
        event.preventDefault();
        editor.redo();
        return;
      }
      if (key === 'escape') {
        editor.select(null);
        return;
      }
      const selected = editor.selected;
      if (!selected) return;
      const step = event.shiftKey ? 5 : 1;
      const moves: Record<string, [number, number]> = {
        arrowleft: [-step, 0],
        arrowright: [step, 0],
        arrowup: [0, -step],
        arrowdown: [0, step],
      };
      if (moves[key] && !selected.parentId) {
        event.preventDefault();
        editor.moveItem(selected.id, selected.posX + moves[key]![0], selected.posZ + moves[key]![1]);
      } else if (key === 'r' && !selected.parentId) {
        event.preventDefault();
        editor.updateItem(selected.id, { rotation: selected.rotation + 90 });
      } else if ((key === 'delete' || key === 'backspace') && !selected.parentId) {
        event.preventDefault();
        setDeleteTarget(selected);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editor]);

  const toRoomPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return null;
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const transformed = point.matrixTransform(matrix.inverse());
    return { x: transformed.x, z: transformed.y };
  };
  const itemPosition = (item: Item) => {
    const position = worldPosition(item, byId);
    if (dragPreview?.id === item.id) return { x: dragPreview.x, z: dragPreview.z, rotation: position.rotation };
    return position;
  };
  const dropType = (typeKey: string, event: DragEvent<SVGSVGElement>) => {
    event.preventDefault();
    if (typeKey === 'waiter' && waitressAlreadyAdded) return;
    const type = addableTypes.find((candidate) => candidate.typeKey === typeKey);
    const point = toRoomPoint(event.clientX, event.clientY);
    if (type && point) addType(type, { posX: Math.round(point.x), posZ: Math.round(point.z) });
  };

  const inspector = (
    <Inspector
      item={editor.selected}
      definition={selectedType}
      allItems={editor.items}
      status={editor.selected ? statusOf(editor.selected) : 'AVAILABLE'}
      problems={selectedProblems}
      busy={editor.busy !== null}
      availabilityEnabled={editor.selected ? editor.publishedIds.has(editor.selected.id) : false}
      onPatch={(patch) => editor.selected && editor.updateItem(editor.selected.id, patch)}
      onAvailability={async (status) => {
        if (!editor.selected) return;
        const item = editor.selected;
        setAvailabilityError(null);
        try {
          const updated = await setItemAvailability(item.id, status);
          editor.updateAvailability(item.id, updated.status ?? status);
          onAvailabilityChanged?.({ ...item, ...updated });
        } catch (cause) {
          setAvailabilityError(humanizeApiError(cause));
        }
      }}
      onDelete={() => editor.selected && setDeleteTarget(editor.selected)}
    />
  );

  if (catalogError) {
    return <div role="alert" className="rounded-xl bg-danger/10 p-4 text-sm text-danger">{catalogError} <button type="button" className="ml-2 underline" onClick={retryCatalog}>Try again</button></div>;
  }

  return (
    <div className="space-y-4">
      {editor.notice && <p role="status" className="rounded-lg bg-soft px-3 py-2 text-sm">{editor.notice}</p>}
      {availabilityError && <p role="alert" className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{availabilityError}</p>}
      {editor.failure && (
        <section role="alert" className="space-y-2 rounded-xl bg-danger/10 p-3 text-sm text-danger">
          <p className="font-medium">
            {editor.failure.status === 403 ? 'Only authorized staff can make this change. ' : ''}
            {editor.failure.message}
          </p>
          {editor.failure.changedByOther && (
            <Button size="sm" variant="outline" onClick={() => window.location.reload()}>Reload latest layout</Button>
          )}
          {editor.failure.problems.length > 0 && (
            <ul className="list-inside list-disc">
              {editor.failure.problems.map((problem, index) => (
                <li key={index}>
                  {typeof problem === 'string' ? problem : (
                    <button type="button" className="text-left underline" onClick={() => editor.select(problem.itemId)}>
                      {problem.itemName}: {problem.issue}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {editor.failure.blockingBookings.map((booking) => (
            <p key={`${booking.bookingId}-${booking.itemId}`}>
              {booking.itemName} is booked by {booking.guestName} on {booking.date} from {booking.startTime} to {booking.endTime}.
            </p>
          ))}
        </section>
      )}
      {editor.warnings.length > 0 && (
        <section role="status" className="rounded-xl bg-warning/15 p-3 text-sm">
          <p className="font-medium">Published with warnings</p>
          <ul className="list-inside list-disc">{editor.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
        </section>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">{activeView === '3d' ? '3D room' : '2D floor plan'}</span>
            <span className="text-xs text-muted-foreground">Select an item to edit it; use the inspector for exact integer positions and rotation.</span>
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setActiveView(activeView === 'plan' ? '3d' : 'plan')}>
                Switch to {activeView === 'plan' ? '3D view' : '2D plan'}
              </Button>
              <Button size="sm" variant="outline" className="xl:hidden" onClick={() => setAddPanelOpen(true)}>Add item</Button>
              <Button size="sm" variant="outline" className="xl:hidden" disabled={!editor.selected} onClick={() => setInspectorOpen(true)}>Inspector</Button>
            </div>
          </div>
          <div className="h-[min(65vh,44rem)] min-h-80 overflow-hidden rounded-xl border border-border bg-background">
            {activeView === '3d' ? (
              <UnifiedLayoutRenderer
                layout={{ room: editor.room, items: previewItems }}
                catalog={types}
                className="h-full"
                onItemClick={editor.select}
                onItemPositionChange={editor.moveItem}
              />
            ) : (
              <svg
                ref={svgRef}
                viewBox={`${-editor.room.floorWidth / 2} ${-editor.room.floorDepth / 2} ${editor.room.floorWidth} ${editor.room.floorDepth}`}
                className="h-full w-full touch-none"
                role="application"
                aria-label="Editable 2D room plan"
                onPointerMove={(event: PointerEvent<SVGSVGElement>) => {
                  if (!dragOrigin.current) return;
                  const point = toRoomPoint(event.clientX, event.clientY);
                  if (!point) return;
                  setDragPreview({
                    id: dragOrigin.current.id,
                    x: Math.round(point.x - dragOrigin.current.dx),
                    z: Math.round(point.z - dragOrigin.current.dz),
                  });
                }}
                onPointerUp={() => {
                  if (dragPreview) editor.moveItem(dragPreview.id, dragPreview.x, dragPreview.z);
                  dragOrigin.current = null;
                  setDragPreview(null);
                }}
                onPointerCancel={() => { dragOrigin.current = null; setDragPreview(null); }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => dropType(event.dataTransfer.getData('text/plain'), event)}
              >
                <rect x={-editor.room.floorWidth / 2} y={-editor.room.floorDepth / 2} width={editor.room.floorWidth} height={editor.room.floorDepth} fill="var(--soft)" stroke={editor.room.wallsHidden ? 'transparent' : 'var(--foreground)'} strokeWidth="0.08" />
                {previewItems.map((item) => {
                  const position = itemPosition(item);
                  const width = Math.max(item.width, 0.3);
                  const depth = Math.max(item.depth, 0.3);
                  const isSelected = editor.selectedId === item.id;
                  const status = statusOf(item);
                  const fill = isBookable(item) ? status === 'AVAILABLE' ? 'var(--success)' : 'var(--danger)' : 'var(--muted-foreground)';
                  const common = {
                    fill,
                    stroke: isSelected ? 'var(--accent)' : 'var(--foreground)',
                    strokeWidth: isSelected ? 0.07 : 0.035,
                  };
                  return (
                    <g
                      key={item.id}
                      transform={`translate(${position.x} ${position.z}) rotate(${-position.rotation})`}
                      className="cursor-pointer"
                      onPointerDown={(event: PointerEvent<SVGGElement>) => {
                        event.stopPropagation();
                        editor.select(item.id);
                        if (event.button !== 0 || item.parentId) return;
                        const point = toRoomPoint(event.clientX, event.clientY);
                        if (point) {
                          dragOrigin.current = { id: item.id, dx: point.x - position.x, dz: point.z - position.z };
                          event.currentTarget.setPointerCapture(event.pointerId);
                        }
                      }}
                    >
                      {item.shape === 'round'
                        ? <circle r={Math.max(width, depth) / 2} {...common} />
                        : <rect x={-width / 2} y={-depth / 2} width={width} height={depth} rx="0.08" {...common} />}
                      <title>{item.name}{item.parentId ? ' (child item)' : ''}</title>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          <details className="rounded-xl border border-border p-3">
            <summary className="cursor-pointer font-medium">Room</summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <NumberField label="Floor width (m)" value={editor.room.floorWidth} min={0.1} onChange={(floorWidth) => editor.updateRoom({ floorWidth })} />
              <NumberField label="Floor depth (m)" value={editor.room.floorDepth} min={0.1} onChange={(floorDepth) => editor.updateRoom({ floorDepth })} />
              <label className="text-sm"><span className="mb-1 block text-muted-foreground">Floor finish</span>
                <select className={fieldClass} value={editor.room.floorFinish} onChange={(event) => editor.updateRoom({ floorFinish: event.target.value })}>
                  {[...new Set([...FLOOR_FINISHES, editor.room.floorFinish])].map((finish) => <option key={finish}>{finish}</option>)}
                </select>
              </label>
              <NumberField label="Wall height (m)" value={editor.room.wallHeight} min={0.1} onChange={(wallHeight) => editor.updateRoom({ wallHeight })} />
              <NumberField label="Wall thickness (m)" value={editor.room.wallThickness} min={0.01} onChange={(wallThickness) => editor.updateRoom({ wallThickness })} />
              <label className="text-sm"><span className="mb-1 block text-muted-foreground">Wall finish</span>
                <Input value={editor.room.wallFinish ?? ''} placeholder="Finish name or colour" onChange={(event) => editor.updateRoom({ wallFinish: event.target.value || null })} />
              </label>
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={editor.room.wallsHidden} onChange={(event) => editor.updateRoom({ wallsHidden: event.target.checked })} />
                Hide walls
              </label>
            </div>
          </details>

        </div>

        <aside className="hidden space-y-4 xl:block">
          <section className="rounded-xl border border-border p-3">
            <h2 className="mb-2 font-medium">Inspector</h2>
            {inspector}
          </section>
          <section className="rounded-xl border border-border p-3">
            <h2 className="mb-2 font-medium">Outliner</h2>
            <ul className="max-h-64 space-y-0.5 overflow-auto">
              {editor.items.filter((item) => !item.parentId).map((item) => (
                <OutlinerNode key={item.id} item={item} childrenByParent={childrenByParent} selectedId={editor.selectedId} statusOf={statusOf} problemsByItem={editor.problemsByItem} allItems={editor.items} onSelect={selectFromOutliner} />
              ))}
              {editor.items.length === 0 && <li className="text-sm text-muted-foreground">No items in the room.</li>}
            </ul>
          </section>
          <section className="rounded-xl border border-border p-3">
            <h2 className="mb-2 font-medium">Add item</h2>
            {addPanel}
          </section>
        </aside>
      </div>

      <section className="grid gap-4 lg:grid-cols-2 xl:hidden">
        <div className="rounded-xl border border-border p-3">
          <h2 className="mb-2 font-medium">Outliner</h2>
          <ul className="max-h-56 space-y-0.5 overflow-auto">
            {editor.items.filter((item) => !item.parentId).map((item) => (
              <OutlinerNode key={item.id} item={item} childrenByParent={childrenByParent} selectedId={editor.selectedId} statusOf={statusOf} problemsByItem={editor.problemsByItem} allItems={editor.items} onSelect={selectFromOutliner} />
            ))}
          </ul>
        </div>
      </section>

      <Dialog
        open={addPanelOpen}
        onClose={() => setAddPanelOpen(false)}
        title="Add item"
        description="Choose a catalog type to add it to the room."
        className="fixed inset-x-0 bottom-0 m-0 max-h-[85dvh] w-full max-w-full rounded-t-2xl rounded-b-none"
        contentClassName="mt-4 max-h-[68dvh] overflow-y-auto"
      >{addPanel}</Dialog>
      <Dialog
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        title={editor.selected?.name ?? 'Item inspector'}
        description="Changes are part of the room draft."
        className="fixed inset-x-0 bottom-0 m-0 max-h-[85dvh] w-full max-w-full rounded-t-2xl rounded-b-none"
        contentClassName="mt-4 max-h-[68dvh] overflow-y-auto"
      >{inspector}</Dialog>

      <Dialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? 'item'}?`}
        description={childNames.length ? `Deleting ${deleteTarget?.name} will also remove: ${childNames.join(', ')}.` : 'This item will be removed from the draft.'}
      >
        <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
        <Button type="button" variant="danger" onClick={() => {
          if (deleteTarget) editor.deleteItem(deleteTarget.id);
          setDeleteTarget(null);
        }}>Delete cascade</Button>
      </Dialog>

      <footer aria-label="Layout publishing" className="sticky bottom-0 z-20 rounded-xl border border-border bg-card/95 p-3 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <p aria-live="polite" className={`mr-auto text-sm ${editor.unsaved ? 'font-medium' : 'text-muted-foreground'}`}>
            {editor.unsaved ? 'Unsaved changes' : editor.dirty ? 'Draft saved' : 'No unpublished changes'}
          </p>
          <Button size="sm" variant="outline" disabled={!editor.unsaved || editor.busy !== null} onClick={() => void editor.save()}>Save draft</Button>
          <Button size="sm" variant="outline" disabled={editor.busy !== null || (!editor.dirty && !editor.hasServerDraft)} onClick={() => void editor.discard()}>Discard</Button>
          <Button size="sm" disabled={!editor.dirty || editor.busy !== null} onClick={() => void editor.publish()}>
            {editor.busy === 'publish' ? 'Publishing…' : 'Publish'}
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>{editor.busy === 'save' ? 'Saving draft…' : editor.busy === 'discard' ? 'Discarding…' : `${editor.items.length} items`}</span>
          <span className="grow" />
          <Button size="sm" variant="ghost" disabled={!editor.canUndo || editor.busy !== null} onClick={editor.undo}>Undo</Button>
          <Button size="sm" variant="ghost" disabled={!editor.canRedo || editor.busy !== null} onClick={editor.redo}>Redo</Button>
        </div>
      </footer>
    </div>
  );
}
