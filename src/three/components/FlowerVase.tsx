"use client";

// sofa-app/components/FlowerVase.tsx
// Loose bouquet of orange poppies, coral/peach blooms, pink ranunculus pompoms and buds with green leaves,
// in a round-bellied painted ceramic vase with handles. Transparent background.
// Set SHOW_SHADOW = true for a soft contact shadow.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildOriginalFlowerVase } from '../models/library/flowerVase';
import { disposeModelResources } from '../disposeModelResources';

const SHOW_SHADOW = false;

export default function FlowerVase() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.05, 20);
    camera.position.set(0.3, 0.42, 1.25);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = SHOW_SHADOW;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.7;
    const key = new THREE.DirectionalLight(0xfff0dc, 1.6);
    key.position.set(1.4, 2.2, 1.8);
    if (SHOW_SHADOW) {
      key.castShadow = true;
      key.shadow.radius = 8;
      Object.assign(key.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1 });
    }
    scene.add(key);

    scene.add(buildOriginalFlowerVase());

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.26, 0);
    controls.enableDamping = true;
    controls.minDistance = 0.4;
    controls.maxDistance = 3;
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
      disposeModelResources(scene);
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
