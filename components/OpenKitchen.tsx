"use client";

// components/OpenKitchen.tsx
// Composes the scene from two parts:
//   kitchen/House.ts       -> the building (floor, walls, windows, garden, sun, ceiling lights, slatted wall)
//   kitchen/KitchenBar.ts  -> the open kitchen bar (bar, stools, wine glasses, cooking line, hood, flame)
// Shared helpers + materials live in kitchen/shared.ts
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Ctx, makeMats } from "./kitchen/shared";
import { buildHouse } from "./kitchen/House";
import { buildKitchenBar } from "./kitchen/KitchenBar";

export default function OpenKitchen() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#e8dfd0");

    const camera = new THREE.PerspectiveCamera(48, mount.clientWidth / mount.clientHeight, 0.1, 80);
    camera.position.set(4.6, 1.5, 4.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;

    /* ---------- build the two parts ---------- */
    const ctx: Ctx = { scene, keep, disposables, mats: makeMats(keep) };
    buildHouse(ctx); // part 1: the house
    const kitchen = buildKitchenBar(ctx); // part 2: the open kitchen bar

    /* ---------- controls ---------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(-0.4, 1.15, -0.4);
    controls.enableDamping = true;
    controls.minDistance = 1.5;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    const ro = new ResizeObserver(() => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    });
    ro.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      kitchen.update(clock.getElapsedTime());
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
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      disposables.forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}