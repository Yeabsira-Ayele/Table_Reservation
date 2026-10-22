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
    <div className="relative h-full min-h-0 w-full min-w-0 overflow-hidden rounded-2xl bg-background shadow-[0_0_40px_rgba(0,0,0,0.25)] dark:shadow-[0_0_40px_rgba(231,180,84,0.25)] max-[900px]:order-first max-[900px]:h-[65vh] max-[900px]:min-h-[420px]">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      {/* Zoom / reset / fullscreen */}
      <div className="absolute bottom-3 right-3 flex flex gap-1.5">  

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

   
    </div>
  );
}