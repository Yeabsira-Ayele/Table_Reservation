import * as THREE from 'three';
import { makeCanvas } from './canvas';

export const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });

export function tileTexture(
  base: [number, number, number],
  line: string,
  n: number,
  repeat: [number, number],
): THREE.CanvasTexture {
  const { canvas, ctx: x } = makeCanvas(256);
  const s = 256 / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const v = Math.random() * 14 - 7;
      x.fillStyle = `rgb(${(base[0] + v) | 0},${(base[1] + v) | 0},${(base[2] + v) | 0})`;
      x.fillRect(i * s, j * s, s, s);
    }
  }
  x.strokeStyle = line;
  x.lineWidth = 3;
  for (let i = 0; i <= n; i++) {
    x.beginPath();
    x.moveTo(i * s, 0);
    x.lineTo(i * s, 256);
    x.moveTo(0, i * s);
    x.lineTo(256, i * s);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function woodMaterial(base = '#70452b', roughness = 0.42): THREE.MeshStandardMaterial {
  const { canvas, ctx: x } = makeCanvas(256);
  x.fillStyle = base;
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    x.strokeStyle = `rgba(${(30 + Math.random() * 40) | 0},${(15 + Math.random() * 20) | 0},5,${0.15 + Math.random() * 0.25})`;
    x.lineWidth = 1 + Math.random() * 2;
    x.beginPath();
    const y = Math.random() * 256;
    x.moveTo(0, y);
    x.bezierCurveTo(80, y + Math.random() * 8 - 4, 170, y + Math.random() * 8 - 4, 256, y);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness, metalness: 0.05, side: THREE.DoubleSide });
}
/** Warm-white speckled plaster used for the solid walls. */
function plasterMaterial(): THREE.MeshStandardMaterial {
  const { canvas, ctx: x } = makeCanvas(256);
  x.fillStyle = '#e6d2a8';                       // warm cream plaster (shared by all solid walls)
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2500; i++) {               // tiny specks so the wall isn't flat
    const v = (Math.random() * 40 - 20) | 0;
    x.fillStyle = `rgba(${128 + v},${120 + v},${108 + v},0.12)`;
    x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, metalness: 0 });
}

export function createMaterials() {
  return {
    wood: woodMaterial(),
    plaster: plasterMaterial(), // NEW: wall finish
    // Table / chair set
    tableWood: woodMaterial('#B88750', 0.5),   // Tabletop
chairWood: woodMaterial('#98652F', 0.55),  // Chair wood
steel: mat(0x25282a, { roughness: 0.45, metalness: 0.6 }),   // Metal legs (table frame)
leather: mat(0x000000, { roughness: 0.2 }),                  // Chair upholstery (seat cushion)
leaf: mat(0x527a50, { roughness: 0.7 }),                     // Plants
    chrome: mat(0xd0d4d8, { roughness: 0.2, metalness: 0.9 }),
    cream: mat(0xf2ebdd, { roughness: 0.88, metalness: 0 }),
    black: mat(0x101010, { roughness: 0.82, metalness: 0 }),
    brass: mat(0xc9a15a, { roughness: 0.28, metalness: 0.65, emissive: 0x3d2c0f, emissiveIntensity: 0.7 }),
    dark: mat(0x2b2f36, { roughness: 0.5, metalness: 0.4 }),
    metal: mat(0x1d2025, { roughness: 0.35, metalness: 0.8 }),
    glass: mat(0xa8d0e0, { transparent: true, opacity: 0.18, roughness: 0.02, metalness: 0.3 }),
    ceramic: mat(0xf6f3ee, { roughness: 0.3 }),
    teal: mat(0x174a52, { roughness: 0.85 }),
    
    warm: new THREE.MeshBasicMaterial({ color: 0xffc27a }),
    shelfGlow: new THREE.MeshBasicMaterial({ color: 0xffc77d }),
    // bottle liquids / labels
    amber: [0x9b5418, 0x6d3512, 0x3f2416, 0xb87927].map((c) => mat(c, { roughness: 0.24, metalness: 0.08 })),
    beer: [0x56351b, 0x24553a].map((c) => mat(c, { roughness: 0.25, metalness: 0.04 })),
    labels: [0xe7d7b4, 0xb8c4a2, 0xeadfc9].map((c) => mat(c, { roughness: 0.8 })),
  };
}

export type Materials = ReturnType<typeof createMaterials>;