'use client';

import { useEffect,useState , useRef } from 'react';
import type { MarkerState, ViewMode } from '@/lib/types';
import { RestaurantEngine } from '@/three/RestaurantEngine';

interface Props {
  view: ViewMode;
  markers: Record<number, MarkerState>;
  onPick: (id: number | null) => void;
  onResetView: () => void;
}

const toolBtn =
  'h-9 w-9 cursor-pointer rounded-lg border border-line bg-card p-0 text-foreground transition-colors hover:border-primary';

export default function Viewport({ view, markers, onPick, onResetView }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const needleRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<RestaurantEngine | null>(null);
  const pickRef = useRef(onPick);
    const [spinning, setSpinning] = useState(false);
  pickRef.current = onPick;
    useEffect(() => {
    engineRef.current?.setAutoRotate(spinning);
  }, [spinning]);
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
  }, [view]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => {});
  };

  return (
    <div className="relative h-full min-h-0 w-full min-w-0 overflow-hidden max-[900px]:order-first max-[900px]:h-[65vh] max-[900px]:min-h-[420px]">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {/* Compass */}
      <div className="absolute bottom-12 left-3 grid h-[54px] w-[54px] place-items-center rounded-full border border-line bg-card">
        <span className="absolute top-0.5 text-[10px] font-bold">N</span>
        <div
          ref={needleRef}
          className="h-0 w-0 origin-[50%_70%] border-[7px] border-t-0 border-transparent border-b-[20px] border-b-booked"
        />
      </div>

      {/* Zoom / reset / fullscreen */}
      <div className="absolute bottom-3 right-3 flex flex-col gap-1.5">
        <button className={toolBtn} title="Zoom in" onClick={() => engineRef.current?.zoom(1)}>
          ＋
        </button>
        <button className={toolBtn} title="Zoom out" onClick={() => engineRef.current?.zoom(-1)}>
          −
        </button>
        <button
          className={toolBtn}
          title="Reset view"
          onClick={() => {
            engineRef.current?.reset();
            onResetView();
          }}
        >
          ⟲
        </button>
                <button className={toolBtn} title="Rotate left" onClick={() => engineRef.current?.rotateBy(-45)}>
          ↺
        </button>
        <button className={toolBtn} title="Rotate right" onClick={() => engineRef.current?.rotateBy(45)}>
          ↻
        </button>
        <button
          className={`${toolBtn} ${spinning ? '!border-primary !bg-primary !text-primary-foreground' : ''}`}
          title="Auto-rotate"
          onClick={() => setSpinning((s) => !s)}
        >
          ⟳
        </button>
        <button className={toolBtn} title="Fullscreen" onClick={toggleFullscreen}>
          ⛶
        </button>
      </div>

      <div className="absolute bottom-2.5 left-3 rounded-lg bg-card px-2.5 py-1 text-[12px] text-mut">
        Drag to rotate · scroll to zoom · click a table
      </div>
    </div>
  );
}