"use client";

// sofa-app/components/OakTable.tsx
// Rectangular oak table: rounded, bevelled top with warm grain, two square black steel columns
// on a flat black base plate. Transparent background (the page colour shows through).
// Drag to orbit, scroll to zoom.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { registerCachedTexture } from "../textureCache";

const TABLE_LENGTH = 1.2;
const TABLE_DEPTH = 0.78;
const TABLE_TOP = 0.74;
const TABLE_TOP_THICKNESS = 0.036;
let cachedOakTexture: THREE.CanvasTexture | null = null;
export const NATIVE_SIZE = {
  width: TABLE_LENGTH,
  depth: TABLE_DEPTH,
  height: TABLE_TOP + TABLE_TOP_THICKNESS,
};

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Warm oak grain, streaks run along the canvas X axis (= table length). */
function makeOakTexture() {
  if (cachedOakTexture) return cachedOakTexture;
  const W = 1024;
  const H = 640;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const rnd = rng(11);

  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, "#cf8f42");
  base.addColorStop(0.5, "#d99a4a");
  base.addColorStop(1, "#c98836");
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  // long grain lines
  for (let i = 0; i < 900; i++) {
    const y = rnd() * H;
    const x = rnd() * W;
    const len = 80 + rnd() * 500;
    const r = rnd();
    g.strokeStyle =
      r > 0.7 ? "rgba(255,214,150,0.22)" : r > 0.25 ? "rgba(120,70,25,0.16)" : "rgba(90,50,15,0.28)";
    g.lineWidth = 0.6 + rnd() * 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + len * 0.3, y + (rnd() - 0.5) * 6, x + len * 0.7, y + (rnd() - 0.5) * 6, x + len, y + (rnd() - 0.5) * 3);
    g.stroke();
  }

  // cathedral / flame figures
  for (let k = 0; k < 14; k++) {
    const cx = rnd() * W;
    const cy = rnd() * H;
    const rx = 60 + rnd() * 140;
    for (let n = 1; n <= 7; n++) {
      g.strokeStyle = `rgba(110,62,20,${0.22 - n * 0.02})`;
      g.lineWidth = 1 + rnd();
      g.beginPath();
      g.ellipse(cx, cy, rx * (n / 7), 4 + n * 3.2, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // soft light bands
  for (let i = 0; i < 6; i++) {
    const y = rnd() * H;
    const grad = g.createLinearGradient(0, y - 40, 0, y + 40);
    grad.addColorStop(0, "rgba(255,225,170,0)");
    grad.addColorStop(0.5, "rgba(255,225,170,0.12)");
    grad.addColorStop(1, "rgba(255,225,170,0)");
    g.fillStyle = grad;
    g.fillRect(0, y - 40, W, 80);
  }

  const tex = registerCachedTexture(new THREE.CanvasTexture(c));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  cachedOakTexture = tex;
  return tex;
}

function roundedRectShape(w: number, d: number, r: number) {
  const x = -w / 2;
  const y = -d / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + d - r);
  s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + d);
  s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

export function buildOriginalOakTable(): THREE.Group {
  const group = new THREE.Group();
  const oak = makeOakTexture();
  oak.repeat.set(1 / TABLE_LENGTH, 1 / TABLE_DEPTH);
  const topMaterial = new THREE.MeshPhysicalMaterial({
    map: oak,
    roughness: 0.42,
    metalness: 0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  });
  const topGeometry = new THREE.ExtrudeGeometry(roundedRectShape(TABLE_LENGTH, TABLE_DEPTH, 0.045), {
    depth: TABLE_TOP_THICKNESS - 0.008,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 3,
    curveSegments: 16,
  });
  topGeometry.rotateX(-Math.PI / 2);
  const top = new THREE.Mesh(topGeometry, topMaterial);
  top.position.y = TABLE_TOP + 0.004;
  group.add(top);

  const metal = new THREE.MeshStandardMaterial({ color: "#121212", metalness: 0.55, roughness: 0.4 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.014, 0.46, 4, 0.006), metal);
  base.position.y = 0.014 / 2;
  group.add(base);

  const columnHeight = TABLE_TOP - 0.014;
  for (const side of [-1, 1]) {
    const column = new THREE.Mesh(new RoundedBoxGeometry(0.085, columnHeight, 0.085, 3, 0.003), metal);
    column.position.set(side * 0.27, 0.014 + columnHeight / 2, 0);
    group.add(column);
    const collar = new THREE.Mesh(new RoundedBoxGeometry(0.093, 0.05, 0.093, 3, 0.003), metal);
    collar.position.set(side * 0.27, 0.014 + 0.025, 0);
    group.add(collar);
    const plate = new THREE.Mesh(new RoundedBoxGeometry(0.115, 0.006, 0.115, 2, 0.002), metal);
    plate.position.set(side * 0.27, TABLE_TOP - 0.003, 0);
    group.add(plate);
  }
  group.traverse((object) => {
    if (object instanceof THREE.Mesh) object.castShadow = object.receiveShadow = true;
  });
  return group;
}

export default function OakTable() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene(); // no background -> transparent

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.05, 30);
    camera.position.set(1.7, 1.3, 2.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.9;
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(1.5, 3, 2);
    scene.add(key);

    const table = buildOriginalOakTable();
    scene.add(table);

    /* ---------------- controls / loop ---------------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.38, 0);
    controls.enableDamping = true;
    controls.minDistance = 0.8;
    controls.maxDistance = 8;
    controls.maxPolarAngle = Math.PI * 0.55;
    controls.enablePan = false;

    const ro = new ResizeObserver(() => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    });
    ro.observe(mount);

    let raf = 0;
    const tick = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      const disposedMaterials = new Set<THREE.Material>();
      const disposedTextures = new Set<THREE.Texture>();
      table.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if (disposedMaterials.has(material)) return;
          disposedMaterials.add(material);
          if (material instanceof THREE.MeshPhysicalMaterial && material.map && !disposedTextures.has(material.map)) {
            disposedTextures.add(material.map);
            material.map.dispose();
          }
          material.dispose();
        });
      });
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}