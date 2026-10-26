"use client";

// sofa-app/components/OakFloor.tsx
// Floor only, taken from BarStools.tsx: warm oak planks with grain, seams and end joints,
// lit by the same warm sun + soft room environment. Drag to orbit, scroll to zoom.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const BG = "#cdbfa6"; // same background as BarStools; the far floor fades into it
const FLOOR_SIZE = 40; // metres
const TILE_M = 4; // metres covered by one texture tile (same plank size as BarStools)

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeFloorTexture() {
  const rand = mulberry32(21);
  const W = 1024,
    H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c79e6c";
  g.fillRect(0, 0, W, H);
  const plankW = 128;
  for (let x = 0; x < W; x += plankW) {
    const tone = 0.88 + rand() * 0.22;
    g.fillStyle = `rgba(${210 * tone},${160 * tone},${105 * tone},1)`;
    g.fillRect(x, 0, plankW, H);
    // grain
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(110,72,38,${0.05 + rand() * 0.1})`;
      g.lineWidth = 0.6 + rand() * 1.4;
      const gx = x + rand() * plankW;
      g.beginPath();
      g.moveTo(gx, 0);
      g.bezierCurveTo(gx + 4, H * 0.3, gx - 4, H * 0.6, gx + 2, H);
      g.stroke();
    }
    // plank seams
    g.fillStyle = "rgba(70,45,22,0.55)";
    g.fillRect(x, 0, 2, H);
    const joint = rand() * H;
    g.fillRect(x, joint, plankW, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.set(FLOOR_SIZE / TILE_M, FLOOR_SIZE / TILE_M);
  return t;
}

export default function OakFloor() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.Fog(BG, 6, 18); // far planks melt into the background

    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 80);
    camera.position.set(0.3, 1.25, 3.3);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    const sun = new THREE.DirectionalLight(0xffe3b8, 2.4);
    sun.position.set(-3.5, 3.2, 3.2);
    scene.add(sun);

    // Floor
    const floorTex = makeFloorTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floorGeo = new THREE.PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE);
    const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.15, 0, 0);
    controls.enableDamping = true;
    controls.minDistance = 0.8;
    controls.maxDistance = 9;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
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
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
