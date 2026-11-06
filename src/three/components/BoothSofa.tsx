"use client";

// app/components/BoothSofa.tsx
// npm i three @types/three
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { registerCachedTexture } from "../textureCache";

// ---- Dimensions (meters) ----
const W = 1.4; // overall width
const D = 0.68; // depth
const H = 1.0; // overall height
const LEG_H = 0.12;
const SEAT_TOP = 0.46;
const PANEL_T = 0.04; // oak side panel thickness
const CHANNELS = 10;
export const NATIVE_SIZE = { width: W, depth: D, height: H };
let cachedOakTexture: THREE.CanvasTexture | null = null;

function makeOakTexture() {
  if (cachedOakTexture) return cachedOakTexture;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c98f4d";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 512;
    const len = 40 + Math.random() * 220;
    const y = Math.random() * 512;
    g.strokeStyle = `rgba(${90 + Math.random() * 50},${50 + Math.random() * 30},20,${
      0.05 + Math.random() * 0.12
    })`;
    g.lineWidth = 0.5 + Math.random() * 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + 3, y + len * 0.3, x - 3, y + len * 0.6, x + 1, y + len);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  cachedOakTexture = registerCachedTexture(t);
  return cachedOakTexture;
}

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2,
    y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Rounded, softly bevelled block (upholstery). Centered on origin. */
function cushionGeometry(w: number, h: number, d: number, r = 0.03, bevel = 0.012) {
  const geo = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, r), {
    depth: d - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 8,
  });
  geo.translate(0, 0, -(d - bevel * 2) / 2);
  return geo;
}

/** Side panel profile: tall back, lower seat-height front, rounded corners. Shape x = world z. */
function sidePanelGeometry() {
  const back = -D / 2;
  const front = D / 2;
  const s = new THREE.Shape();
  s.moveTo(front - 0.05, LEG_H);
  s.lineTo(back, LEG_H);
  s.lineTo(back, H - 0.1);
  s.quadraticCurveTo(back, H, back + 0.1, H); // rounded top-back corner
  s.lineTo(back + 0.12, H);
  s.quadraticCurveTo(back + 0.2, H, back + 0.2, H - 0.1); // shoulder
  s.lineTo(back + 0.2, SEAT_TOP + 0.16);
  s.quadraticCurveTo(back + 0.2, SEAT_TOP + 0.01, back + 0.3, SEAT_TOP + 0.01); // step down to seat
  s.lineTo(front - 0.06, SEAT_TOP + 0.01);
  s.quadraticCurveTo(front, SEAT_TOP + 0.01, front, SEAT_TOP - 0.05); // rounded front
  s.lineTo(front, LEG_H + 0.05);
  s.quadraticCurveTo(front, LEG_H, front - 0.05, LEG_H);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: PANEL_T - 0.012,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -(PANEL_T - 0.012) / 2);
  geo.rotateY(-Math.PI / 2); // shape x -> world z, extrusion -> x
  return geo;
}

export function buildOriginalBoothSofa(): THREE.Group {
  const leather = new THREE.MeshStandardMaterial({
    color: "#7da184",
    roughness: 0.42,
    metalness: 0,
  });
  const oakTex = makeOakTexture();
  const oak = new THREE.MeshStandardMaterial({
    map: oakTex,
    color: "#ffffff",
    roughness: 0.55,
  });
  const sofa = new THREE.Group();

  const seatH = SEAT_TOP - LEG_H;
  const seat = new THREE.Mesh(
    cushionGeometry(W - PANEL_T * 2, seatH, D, 0.035, 0.014),
    leather,
  );
  seat.position.set(0, LEG_H + seatH / 2, 0);
  seat.castShadow = seat.receiveShadow = true;
  sofa.add(seat);

  const innerW = W - PANEL_T * 2;
  const chW = innerW / CHANNELS;
  for (let i = 0; i < CHANNELS; i++) {
    const x = -innerW / 2 + chW * (i + 0.5);
    const edge = Math.abs(i - (CHANNELS - 1) / 2) / ((CHANNELS - 1) / 2);
    const top = H - 0.015 - edge * edge * 0.03;
    const hh = top - SEAT_TOP;
    const pillow = new THREE.Mesh(cushionGeometry(chW - 0.004, hh, 0.12, 0.03, 0.014), leather);
    pillow.position.set(x, SEAT_TOP + hh / 2, -D / 2 + 0.06);
    pillow.castShadow = pillow.receiveShadow = true;
    sofa.add(pillow);
  }

  const panelGeo = sidePanelGeometry();
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(panelGeo, oak);
    panel.position.x = side * (W / 2 - PANEL_T / 2);
    panel.castShadow = panel.receiveShadow = true;
    sofa.add(panel);
  }

  const legGeo = new THREE.CylinderGeometry(0.03, 0.025, LEG_H, 4, 1);
  legGeo.rotateY(Math.PI / 4);
  const legPos: [number, number][] = [
    [-W / 2 + 0.07, -D / 2 + 0.08],
    [W / 2 - 0.07, -D / 2 + 0.08],
    [-W / 2 + 0.07, D / 2 - 0.08],
    [W / 2 - 0.07, D / 2 - 0.08],
  ];
  for (const [x, z] of legPos) {
    const leg = new THREE.Mesh(legGeo, oak);
    leg.position.set(x, LEG_H / 2, z);
    leg.castShadow = true;
    sofa.add(leg);
  }
  return sofa;
}

export default function BoothSofa() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f4f4f2");

    const camera = new THREE.PerspectiveCamera(35, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.set(2.4, 1.5, 2.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    // Lighting
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2, 3.5, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 });
    scene.add(key);

    const sofa = buildOriginalBoothSofa();

    scene.add(sofa);

    // Ground shadow catcher
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.ShadowMaterial({ opacity: 0.18 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.5, 0);
    controls.enableDamping = true;
    controls.minDistance = 1.5;
    controls.maxDistance = 6;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    // Resize
    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    const ro = new ResizeObserver(onResize);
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
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
        }
      });
      const disposedMaterials = new Set<THREE.Material>();
      const disposedTextures = new Set<THREE.Texture>();
      sofa.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          if (disposedMaterials.has(material)) return;
          disposedMaterials.add(material);
          if (material instanceof THREE.MeshStandardMaterial && material.map && !disposedTextures.has(material.map)) {
            disposedTextures.add(material.map);
            material.map.dispose();
          }
          material.dispose();
        });
      });
      cachedOakTexture = null;
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100vh" }} />;
}

/*
Usage (app/page.tsx):

import dynamic from "next/dynamic";
const BoothSofa = dynamic(() => import("./components/BoothSofa"), { ssr: false });

export default function Page() {
  return <BoothSofa />;
}
*/
