"use client";

// sofa-app/components/GlassPartition.tsx
// Brushed-brass partition: outer rectangular frame, three fluted-glass panels in their own
// brass frames (rounded top-outer corners on the first and last panel), two full-height dividers.
// Transparent background (the page colour shows through). Drag to orbit, scroll to zoom.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One rib (half-cylinder) per tile: gives the vertical fluted-glass normals. */
function makeFluteNormal() {
  const W = 64;
  const H = 4;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  for (let x = 0; x < W; x++) {
    const u = ((x + 0.5) / W) * 2 - 1; // -1..1 across the rib
    const slope = -u / Math.sqrt(Math.max(1 - u * u, 0.08));
    const nx = Math.max(-1, Math.min(1, slope / 2.5));
    g.fillStyle = `rgb(${Math.round(128 + 127 * nx)},128,255)`;
    g.fillRect(x, 0, 1, H);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** Brushed-metal streaks for the brass roughness variation. */
function makeBrushedTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rnd = rng(5);
  g.fillStyle = "#9a9a9a";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 500; i++) {
    const v = 120 + Math.floor(rnd() * 100);
    g.fillStyle = `rgba(${v},${v},${v},0.35)`;
    g.fillRect(rnd() * S, 0, 1, S);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** Rectangle with optional rounded top-left / top-right corners. */
function roundedShape(x0: number, y0: number, x1: number, y1: number, rtl: number, rtr: number) {
  const s = new THREE.Shape();
  s.moveTo(x0, y0);
  s.lineTo(x1, y0);
  s.lineTo(x1, y1 - rtr);
  if (rtr > 0) s.absarc(x1 - rtr, y1 - rtr, rtr, 0, Math.PI / 2, false);
  s.lineTo(x0 + rtl, y1);
  if (rtl > 0) s.absarc(x0 + rtl, y1 - rtl, rtl, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0);
  return s;
}

export default function GlassPartition() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene(); // no background -> transparent

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.05, 30);
    camera.position.set(1.5, 0.7, 3.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 1.0;
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(1.5, 2.5, 2.5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xfff2dd, 0.6);
    fill.position.set(-2, 1, 1.5);
    scene.add(fill);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    /* ---------------- materials ---------------- */
    const brushed = track(makeBrushedTexture());
    const brass = track(
      new THREE.MeshStandardMaterial({
        color: "#d6a02c",
        metalness: 1,
        roughness: 0.3,
        roughnessMap: brushed,
      })
    );

    const flute = track(makeFluteNormal());
    const PITCH = 0.0075; // width of one glass rib (m)
    flute.repeat.set(1 / PITCH, 1);
    const glassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#e9ecee",
        metalness: 0.25,
        roughness: 0.22,
        transmission: 0.55,
        thickness: 0.01,
        ior: 1.5,
        normalMap: flute,
        normalScale: new THREE.Vector2(1.4, 1.4),
        clearcoat: 0.6,
        clearcoatRoughness: 0.2,
        side: THREE.DoubleSide,
      })
    );

    const box = (w: number, h: number, d: number, x: number, y: number, z = 0) => {
      const geo = track(new THREE.BoxGeometry(w, h, d));
      const m = new THREE.Mesh(geo, brass);
      m.position.set(x, y, z);
      scene.add(m);
      return m;
    };

    /* ---------------- dimensions ---------------- */
    const W = 1.8; // overall width
    const H = 0.62; // overall height
    const POST = 0.024; // square post section
    const DEPTH = 0.024;
    const RAIL = 0.012; // outer top rail height
    const XI = -0.66; // inner frame left edge
    const XR = 0.88; // inner frame right edge
    const DIV = [-0.15 + 0.0, 0.365]; // divider x positions
    const PY0 = 0.035; // panel frame bottom
    const PY1 = 0.5; // panel frame top
    const BAR = 0.014; // panel frame bar thickness
    const FR_D = 0.02; // panel frame depth
    const CORNER = 0.095;

    /* ---------------- outer frame ---------------- */
    // left and right full-height posts
    box(POST, H, DEPTH, -W / 2, H / 2);
    box(POST, H, DEPTH, W / 2, H / 2);
    // top rail
    box(W, RAIL, 0.016, 0, H - RAIL / 2 - 0.004);
    // short bottom rail from the left post to the inner frame
    box(XI + W / 2, 0.016, 0.016, (XI - W / 2) / 2 + 0.0, 0.03);
    // foot plates
    box(POST + 0.014, 0.008, DEPTH + 0.014, -W / 2, 0.004);
    box(POST + 0.014, 0.008, DEPTH + 0.014, W / 2, 0.004);

    // dividers: full-height posts with foot plates
    for (const x of DIV) {
      box(POST, H, DEPTH, x, H / 2);
      box(POST + 0.012, 0.008, DEPTH + 0.012, x, 0.004);
    }

    /* ---------------- three panels ---------------- */
    const edges = [XI, DIV[0], DIV[1], XR];
    for (let i = 0; i < 3; i++) {
      const a = edges[i] + (i === 0 ? 0 : POST / 2 - 0.002);
      const b = edges[i + 1] - (i === 2 ? 0 : POST / 2 - 0.002);
      const rtl = i === 0 ? CORNER : 0;
      const rtr = i === 2 ? CORNER : 0;

      // brass frame (outer outline with an inset hole)
      const frame = roundedShape(a, PY0, b, PY1, rtl, rtr);
      frame.holes.push(
        roundedShape(a + BAR, PY0 + BAR, b - BAR, PY1 - BAR, Math.max(rtl - BAR, 0), Math.max(rtr - BAR, 0))
      );
      const frameGeo = track(
        new THREE.ExtrudeGeometry(frame, {
          depth: FR_D,
          bevelEnabled: true,
          bevelSize: 0.0012,
          bevelThickness: 0.0012,
          bevelSegments: 1,
          curveSegments: 20,
        })
      );
      frameGeo.translate(0, 0, -FR_D / 2);
      scene.add(new THREE.Mesh(frameGeo, brass));

      // fluted glass
      const glass = roundedShape(
        a + BAR - 0.001,
        PY0 + BAR - 0.001,
        b - BAR + 0.001,
        PY1 - BAR + 0.001,
        Math.max(rtl - BAR, 0),
        Math.max(rtr - BAR, 0)
      );
      const glassGeo = track(
        new THREE.ExtrudeGeometry(glass, { depth: 0.006, bevelEnabled: false, curveSegments: 20 })
      );
      glassGeo.translate(0, 0, -0.003);
      scene.add(new THREE.Mesh(glassGeo, glassMat));
    }

    /* ---------------- controls / loop ---------------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, H / 2, 0);
    controls.enableDamping = true;
    controls.minDistance = 0.8;
    controls.maxDistance = 8;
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