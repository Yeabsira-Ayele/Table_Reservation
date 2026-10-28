'use client';

import { useEffect, useRef } from 'react';
import { RestaurantEngine } from '@/three/RestaurantEngine';
import type { TableDef, ViewMode } from '@/lib/types';
import type { EditSelection, FloorKind, PartOverrides, SceneObject, TransformMode } from '@/types/scene';

interface Props {
  tables: TableDef[]; // the table draft, drawn live
  tablesRevision: number; // changes when a refused table move must snap back
  objects: SceneObject[];
  parts: PartOverrides | undefined;
  floor: FloorKind;
  selection: EditSelection;
  mode: TransformMode;
  view: ViewMode;
  onPick: (sel: EditSelection) => void;
  /** The gizmo changed the selection. `final` = the drag just ended. */
  onChange: (sel: Exclude<EditSelection, null>, patch: Partial<SceneObject>, final: boolean) => void;
  /** Once, when the scene exists: where each built-in part was originally built. */
  onReady?: (partHomes: Record<string, { x: number; y: number; z: number }>) => void;
}

/** The restaurant 3D scene in edit mode: click anything, then drag the gizmo. Everything redraws live. */
export function SceneViewport({ tables, tablesRevision, objects, parts, floor, selection, mode, view, onPick, onChange, onReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<RestaurantEngine | null>(null);
  const pick = useRef(onPick);
  const change = useRef(onChange);
  const ready = useRef(onReady);
  pick.current = onPick;
  change.current = onChange;
  ready.current = onReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new RestaurantEngine(canvas, {
      onPick: () => {},
      onAzimuth: () => {},
      onEditPick: (sel) => pick.current(sel),
      onEditChange: (sel, patch, final) => change.current(sel, patch, final),
    });
    engine.setEditMode(true);
    engineRef.current = engine;
    ready.current?.(engine.getPartHomes());
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => engineRef.current?.setTables(tables), [tables, tablesRevision]);
  useEffect(() => engineRef.current?.setSceneObjects(objects), [objects]);
  useEffect(() => engineRef.current?.setParts(parts), [parts]);
  useEffect(() => engineRef.current?.setFloor(floor), [floor]);
  useEffect(() => engineRef.current?.setTransformMode(mode), [mode]);
  useEffect(() => engineRef.current?.setView(view), [view]);
  // Last, so the things it points at already exist.
  useEffect(() => engineRef.current?.setSelection(selection), [selection, objects, parts, tables]);

  return <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full touch-none select-none rounded-2xl outline-none" />;
}
