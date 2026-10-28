'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { MarkerState, TableDef, ViewMode } from '@/lib/types';
import type { FloorKind, PartOverrides, SceneObject } from '@/types/scene';
import type { Range } from './booking/TimeRangePicker';
import { RestaurantEngine } from '@/three/RestaurantEngine';
import AvailabilityControl from './AvailabilityControl';

interface Props {
  /** Tables to draw, from the backend. */
  tables: TableDef[];
  view: ViewMode;
  markers: Record<number, MarkerState>;
  /** Decor and furniture placed in the admin 3D editor. */
  sceneObjects?: SceneObject[];
  floor?: FloorKind;
  /** Built-in parts (bar, toilet, kitchen...) the admin moved, resized or hid. */
  parts?: PartOverrides;
  onPick: (id: number | null) => void;
  onResetView: () => void;
  /** Called when the 2D/3D button is pressed. The parent owns `view`, so it must update it. */
  onViewChange?: (view: ViewMode) => void;
  // availability (state lives in the parent page)
  range: Range;
  onRangeChange: (range: Range) => void;
  freeCount: number;
  totalCount: number;
  loading?: boolean;
  /** Rendered inside the container, so it stays visible in fullscreen (dialogs, toasts). */
  children?: ReactNode;
}

const toolBtn =
  'flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-card/90 p-0 ' +
  'text-foreground shadow-sm backdrop-blur transition-colors hover:border-primary ' +
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line';

const activeBtn = '!border-primary !bg-primary !text-primary-foreground';

const HINT_KEY = 'availabilityHintSeen';

export default function Viewport({
  tables,
  view,
  markers,
  sceneObjects,
  floor,
  parts,
  onPick,
  onResetView,
  onViewChange,
  range,
  onRangeChange,
  freeCount,
  totalCount,
  loading,
  children,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const needleRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<RestaurantEngine | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  const [spinning, setSpinning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false); // native fullscreen
  const [isFakeFullscreen, setIsFakeFullscreen] = useState(false); // iPhone fallback
  const [showHint, setShowHint] = useState(false); // starts hidden to avoid SSR mismatch
  const expanded = isFullscreen || isFakeFullscreen;
  const isPlan = view === 'plan';

  // Show the "select date & time" hint only until the user has interacted once
  useEffect(() => {
    try {
      if (!localStorage.getItem(HINT_KEY)) setShowHint(true);
    } catch {
      setShowHint(true);
    }
  }, []);

  const dismissHint = useCallback(() => {
    setShowHint(false);
    try {
      localStorage.setItem(HINT_KEY, '1');
    } catch {
      /* ignore */
    }
  }, []);

  // Create / destroy the Three.js engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new RestaurantEngine(canvas, {
      onPick: (id) => pickRef.current(id),
      onAzimuth: (deg) => {
        if (needleRef.current) needleRef.current.style.transform = `rotate(${deg}deg)`;
      },
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setTables(tables);
  }, [tables]);

  useEffect(() => {
    engineRef.current?.setMarkers(markers);
  }, [markers]);

  // Decor and floor finish from the admin scene editor
  useEffect(() => {
    engineRef.current?.setSceneObjects(sceneObjects ?? []);
  }, [sceneObjects]);

  useEffect(() => {
    engineRef.current?.setFloor(floor ?? 'tile');
  }, [floor]);

  useEffect(() => {
    engineRef.current?.setParts(parts);
  }, [parts]);

  useEffect(() => {
    engineRef.current?.setView(view);
    if (view === 'plan') setSpinning(false); // rotation is locked in floor view
  }, [view]);

  useEffect(() => {
    engineRef.current?.setAutoRotate(spinning);
  }, [spinning]);

  // ---------- Fullscreen ----------
  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Fake fullscreen: lock page scroll and allow Esc
  useEffect(() => {
    if (!isFakeFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFakeFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isFakeFullscreen]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    if (isFakeFullscreen) return setIsFakeFullscreen(false);
    if (document.fullscreenElement) return void (await document.exitFullscreen());
    if (el.requestFullscreen) {
      try {
        await el.requestFullscreen(); // the container, so the buttons stay visible
        return;
      } catch {
        /* fall back below */
      }
    }
    setIsFakeFullscreen(true);
  }, [isFakeFullscreen]);

  const handleReset = () => {
    setSpinning(false);
    engineRef.current?.reset();
    onResetView();
  };

  return (
    <div
      ref={containerRef}
      className={`relative min-h-0 min-w-0 overflow-hidden overscroll-contain bg-background ${
        isFakeFullscreen ? 'fixed inset-0 z-50 h-dvh w-screen rounded-none' : 'h-full w-full rounded-2xl'
      }`}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full select-none rounded-2xl outline-none"
      />

      {/* Availability (top left) */}
      <div
        className="absolute left-3 right-16 top-3 z-10 pt-[env(safe-area-inset-top)] sm:right-auto"
        onClickCapture={dismissHint}
      >
        <div className="relative w-fit">
          <AvailabilityControl
            range={range}
            onChange={onRangeChange}
            freeCount={freeCount}
            totalCount={totalCount}
            loading={loading}
          />

          {showHint && (
            <div className="pointer-events-none absolute left-6 top-full mt-2 animate-bounce">
              {/* arrow */}
              <span className="absolute -top-1 left-4 h-2.5 w-2.5 rotate-45 bg-primary" />
              <span className="relative block whitespace-nowrap rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-md">
                Select your date &amp; time here
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Compass (bottom left) */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 pb-[env(safe-area-inset-bottom)]">
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card/90 shadow-sm backdrop-blur">
          <div ref={needleRef} className="relative h-6 w-6">
            <span className="absolute left-1/2 top-0 h-3 w-0.5 -translate-x-1/2 rounded-full bg-primary" />
            <span className="absolute bottom-0 left-1/2 h-3 w-0.5 -translate-x-1/2 rounded-full bg-foreground/30" />
          </div>
        </div>
      </div>

      {/* Controls (top right) */}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          className={`${toolBtn} text-xs font-semibold`}
          title={isPlan ? '3D view' : 'Floor plan view'}
          aria-label={isPlan ? 'Switch to 3D view' : 'Switch to floor plan view'}
          onClick={() => onViewChange?.(isPlan ? '3d' : 'plan')}
        >
          {isPlan ? '3D' : '2D'}
        </button>

        <button
          type="button"
          className={`${toolBtn} ${spinning ? activeBtn : ''}`}
          title="Auto-rotate"
          aria-label="Toggle auto-rotate"
          aria-pressed={spinning}
          disabled={isPlan}
          onClick={() => setSpinning((s) => !s)}
        >
          ⟳
        </button>

        <button type="button" className={toolBtn} title="Reset view" aria-label="Reset view" onClick={handleReset}>
          ⌂
        </button>

        <button
          type="button"
          className={toolBtn}
          title={expanded ? 'Exit fullscreen' : 'Fullscreen'}
          aria-label={expanded ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={toggleFullscreen}
        >
          {expanded ? '✕' : '⛶'}
        </button>
      </div>

      {children}
    </div>
  );
}