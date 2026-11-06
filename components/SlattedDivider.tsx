"use client";

// sofa-app/components/SlattedDivider.tsx
// Matte-black room divider: slim rectangular steel frame with 16 square vertical slats.
// Transparent background (the page colour shows through). Drag to orbit, scroll to zoom.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export default function SlattedDivider() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene(); // no background -> transparent

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.05, 40);
    camera.position.set(1.8, 1.2, 4.6);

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
    key.position.set(2, 3, 3);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffffff, 0.5);
    fill.position.set(-3, 1.5, 2);
    scene.add(fill);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    /* ---------------- dimensions (metres) ---------------- */
    const W = 0.72; // overall width
    const H = 1.85; // overall height
    const FRAME = 0.03; // frame bar width
    const FRAME_D = 0.032; // frame depth
    const SLATS = 16;
    const SLAT_W = 0.02;
    const SLAT_D = 0.03;

    const matte = track(
      new THREE.MeshStandardMaterial({ color: "#1b1b1c", metalness: 0.55, roughness: 0.52 })
    );

    const bar = (w: number, h: number, d: number, x: number, y: number) => {
      const geo = track(new RoundedBoxGeometry(w, h, d, 3, 0.0025));
      const m = new THREE.Mesh(geo, matte);
      m.position.set(x, y, 0);
      scene.add(m);
    };

    /* ---------------- frame ---------------- */
    bar(FRAME, H, FRAME_D, -W / 2 + FRAME / 2, H / 2); // left
    bar(FRAME, H, FRAME_D, W / 2 - FRAME / 2, H / 2); // right
    bar(W, FRAME, FRAME_D, 0, H - FRAME / 2); // top
    bar(W, FRAME, FRAME_D, 0, FRAME / 2); // bottom

    /* ---------------- slats ---------------- */
    const innerW = W - FRAME * 2;
    const innerH = H - FRAME * 2;
    const pitch = innerW / SLATS;
    for (let i = 0; i < SLATS; i++) {
      const x = -innerW / 2 + pitch * (i + 0.5);
      bar(SLAT_W, innerH + 0.004, SLAT_D, x, H / 2);
    }

    /* ---------------- controls / loop ---------------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, H / 2, 0);
    controls.enableDamping = true;
    controls.minDistance = 1;
    controls.maxDistance = 10;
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
      disposables.forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}