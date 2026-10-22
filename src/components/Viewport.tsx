'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { MarkerState, ViewMode } from '@/lib/types';
import { RestaurantEngine } from '@/three/RestaurantEngine';

interface Props {
  view: ViewMode;
  markers: Record<number, MarkerState>;
  onPick: (id: number | null) => void;
  onResetView: () => void;
  /** Called when the 2D/3D button is pressed. The parent owns `view`, so it must update it. */
  onViewChange?: (view: ViewMode) => void;
}

const toolBtn =
  'flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-card/90 p-0 ' +
  'text-foreground shadow-sm backdrop-blur transition-colors hover:border-primary ' +
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line';

const activeBtn = '!border-primary !bg-primary !text-primary-foreground';

export default function Viewport({ view, markers, onPick, onResetView, onViewChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const needleRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<RestaurantEngine | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  const [spinning, setSpinning] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false); // native fullscreen
  const [isFakeFullscreen, setIsFakeFullscreen] = useState(false); // iPhone fallback
  const expanded = isFullscreen || isFakeFullscreen;
  const isPlan = view === 'plan';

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
    engineRef.current?.setMarkers(markers);
  }, [markers]);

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
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full select-none outline-none" />

      {/* Compass (top left) */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 pt-[env(safe-area-inset-top)]">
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
    </div>
  );
}