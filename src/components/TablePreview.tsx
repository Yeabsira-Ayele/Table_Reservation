'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { hex, STATUS_COLORS } from '@/lib/threeLib/tables';
import type { TableDef, TableStatus } from '@/lib/types';
import { buildTable } from '@/three/furniture';
import { createMaterials, type Materials } from '@/three/materials';

/**
 * NEW: a real 3D thumbnail of the selected table. It reuses the SAME buildTable() as the restaurant scene,
 * so the preview shows the actual wood top, steel frame, chairs and place settings.
 * Three views: angled 3D, Side, Top.
 */
type PreviewView = 'angle' | 'side' | 'top';
const VIEWS: { key: PreviewView; label: string }[] = [
  { key: 'angle', label: '3D' },
  { key: 'side', label: 'Side' },
  { key: 'top', label: 'Top' },
];

// camera direction (from the table centre) for each view
const DIRS: Record<PreviewView, THREE.Vector3> = {
  angle: new THREE.Vector3(0.9, 0.85, 1.1).normalize(),
  side: new THREE.Vector3(0, 0.12, 1).normalize(),
  top: new THREE.Vector3(0, 1, 0),
};

function disposeMaterials(M: Materials) {
  (Object.values(M) as unknown[]).flat().forEach((m) => {
    const mt = m as THREE.MeshStandardMaterial | undefined;
    if (mt && typeof mt.dispose === 'function') {
      mt.map?.dispose();
      mt.dispose();
    }
  });
}

export default function TablePreview({ table, status }: { table: TableDef; status: TableStatus }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{ renderer: THREE.WebGLRenderer; M: Materials } | null>(null);
  const [view, setView] = useState<PreviewView>('angle');

  // 1) one renderer + one set of materials for the lifetime of the panel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const M = createMaterials();
    gl.current = { renderer, M };
    return () => {
      disposeMaterials(M);
      renderer.dispose();
      renderer.forceContextLoss();
      gl.current = null;
    };
  }, []);

  // 2) rebuild + render whenever the table or the view changes
  useEffect(() => {
    const g = gl.current;
    const canvas = canvasRef.current;
    if (!g || !canvas) return;
    const { renderer, M } = g;
    const w = canvas.clientWidth || 240;
    const h = canvas.clientHeight || 150;
    renderer.setSize(w, h, false);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xdcecff, 0xb8a58a, 1.1));
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
    sun.position.set(-4, 8, 6);
    scene.add(sun);

    // the table exactly as in the restaurant, moved to the origin, without its floating number marker
    const built = buildTable(table, M, scene);
    built.group.position.set(0, 0, 0);
    built.group.remove(built.marker.sprite);

    // grey floor disc so the table does not float in empty space
    const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshStandardMaterial({ color: 0x7d7d7a, roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.005;
    scene.add(floor);

    // frame the table + chairs
    const box = new THREE.Box3().setFromObject(built.group);
    const centre = box.getCenter(new THREE.Vector3());
    const radius = box.getSize(new THREE.Vector3()).length() / 2;
    const cam = new THREE.PerspectiveCamera(30, w / h, 0.1, 50);
    const halfV = THREE.MathUtils.degToRad(15);
    const halfH = Math.atan(Math.tan(halfV) * (w / h));
    const dist = (radius / Math.sin(Math.min(halfV, halfH))) * 0.92;
    cam.position.copy(centre).addScaledVector(DIRS[view], dist);
    cam.up.set(0, view === 'top' ? 0 : 1, view === 'top' ? -1 : 0); // top view: north (-z) is up
    cam.lookAt(centre);

    renderer.render(scene, cam);

    return () => {
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      (floor.material as THREE.Material).dispose();
    };
  }, [table, view]);

  return (
    // border colour = availability colour (green / red / grey)
    <div className="relative overflow-hidden rounded-lg border-2 bg-soft" style={{ borderColor: hex(STATUS_COLORS[status]) }}>
      <canvas ref={canvasRef} className="block h-[150px] w-full" />
      <div className="absolute bottom-1.5 left-1.5 flex gap-1">
        {VIEWS.map((v) => (
          <button
            key={v.key}
            type="button"
            onClick={() => setView(v.key)}
            className={`rounded-md border px-2 py-[2px] text-[11px] font-semibold ${
              view === v.key ? 'border-primary bg-primary text-primary-foreground' : 'border-line bg-card text-foreground hover:border-primary'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// PREVIOUS VERSION (flat 2D sketch of circles around a rectangle), kept for reference:
// ------------------------------------------------------------------
// 'use client';
// 
// import { useEffect, useRef } from 'react';
// import { seatPositions } from '@/lib/seats';
// import { hex, STATUS_COLORS } from '@/lib/threeLib/tables';
// import type { TableDef, TableStatus } from '@/lib/types';
// 
// const W = 164;
// const H = 132;
// 
// /** Small top-down sketch of the table and its chairs. */
// export default function TablePreview({ table, status }: { table: TableDef; status: TableStatus }) {
//   const ref = useRef<HTMLCanvasElement>(null);
// 
//   useEffect(() => {
//     const c = ref.current;
//     const x = c?.getContext('2d');
//     if (!c || !x) return;
//     x.clearRect(0, 0, W, H);
// 
//     const seats = seatPositions(table);
//     const tableHalfX = table.shape === 'round' ? table.r : table.w / 2;
//     const tableHalfZ = table.shape === 'round' ? table.r : table.d / 2;
//     const extX = Math.max(tableHalfX, ...seats.map((s) => Math.abs(s[0]))) + 0.15;
//     const extZ = Math.max(tableHalfZ, ...seats.map((s) => Math.abs(s[1]))) + 0.15;
//     const k = Math.min(W / 2 / extX, H / 2 / extZ) * 0.92;
//     const cx = W / 2;
//     const cy = H / 2;
// 
//     x.fillStyle = hex(STATUS_COLORS[status]);
//     x.strokeStyle = '#fff';
//     x.lineWidth = 2;
//     x.beginPath();
//     if (table.shape === 'round') x.arc(cx, cy, table.r * k, 0, Math.PI * 2);
//     else x.rect(cx - (table.w / 2) * k, cy - (table.d / 2) * k, table.w * k, table.d * k);
//     x.fill();
//     x.stroke();
// 
//     x.fillStyle = '#f4ecdf';
//     x.strokeStyle = '#151618';
//     seats.forEach(([sx, sz]) => {
//       x.beginPath();
//       x.arc(cx + sx * k, cy + sz * k, Math.max(5, 0.2 * k), 0, Math.PI * 2);
//       x.fill();
//       x.stroke();
//     });
//   }, [table, status]);
// 
//   return (
//     <canvas
//       ref={ref}
//       width={W}
//       height={H}
//       className="h-[66px] w-[82px] rounded-lg border border-line bg-field max-[520px]:h-[60px] max-[520px]:w-[68px]"
//     />
//   );
// }