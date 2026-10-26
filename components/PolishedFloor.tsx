"use client";

// sofa-app/components/PolishedFloor.tsx
// Floor only: polished grey terrazzo / exposed-aggregate concrete.
//  - cool grey cement paste with soft cloudy patches
//  - thousands of smooth, rounded river-pebble flecks (charcoal, black, grey, white)
//  - glossy finish that mirrors warm ceiling lights as long blurred streaks, plus pale window glow
// Far parts of the floor fade into the page colour (FADE_COLOR). Drag to orbit, scroll to zoom.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const FADE_COLOR = 0xf6f6f4; // keep equal to the page background in page.tsx
const FLOOR_SIZE = 60; // metres
const TILE_M = 1.2; // metres covered by one texture tile (smaller = finer pebbles)

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// pebble colours sampled from the photo, with weights
const AGGREGATE: { c: string; w: number }[] = [
  { c: "#2a2d2f", w: 30 }, // charcoal
  { c: "#141516", w: 12 }, // near-black
  { c: "#5e6465", w: 16 }, // mid grey
  { c: "#a8abaa", w: 14 }, // light grey
  { c: "#d9dad6", w: 11 }, // white quartz
  { c: "#87909a", w: 7 }, // blue-grey
  { c: "#9b9585", w: 3 }, // pale beige
  { c: "#6e625a", w: 2 }, // brown-grey
];
const TOTAL_W = AGGREGATE.reduce((s, a) => s + a.w, 0);
function pickAggregate(r: number) {
  let t = r * TOTAL_W;
  for (const a of AGGREGATE) {
    if ((t -= a.w) <= 0) return a.c;
  }
  return AGGREGATE[0].c;
}

/** Seamless colour + roughness canvases drawn together so pebbles line up in both. */
function makeFloorMaps() {
  const S = 2048;
  const col = document.createElement("canvas");
  const rgh = document.createElement("canvas");
  col.width = col.height = rgh.width = rgh.height = S;
  const g = col.getContext("2d")!;
  const r = rgh.getContext("2d")!;
  const rnd = rng(29);

  // cement paste: cool mid grey
  g.fillStyle = "#858886";
  g.fillRect(0, 0, S, S);
  r.fillStyle = "rgb(52,52,52)";
  r.fillRect(0, 0, S, S);

  const wrapped = (x: number, y: number, rad: number, fn: (ox: number, oy: number) => void) => {
    for (const ox of [-S, 0, S]) {
      for (const oy of [-S, 0, S]) {
        const px = x + ox;
        const py = y + oy;
        if (px < -rad || px > S + rad || py < -rad || py > S + rad) continue;
        fn(ox, oy);
      }
    }
  };

  // big soft cloudy patches (lighter and darker), tileable
  for (let i = 0; i < 90; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const rad = 220 + rnd() * 520;
    const light = rnd() > 0.45;
    wrapped(x, y, rad, (ox, oy) => {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, light ? "rgba(190,194,192,0.16)" : "rgba(36,40,42,0.20)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      const gr2 = r.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr2.addColorStop(0, light ? "rgba(20,20,20,0.35)" : "rgba(150,150,150,0.35)");
      gr2.addColorStop(1, "rgba(0,0,0,0)");
      r.fillStyle = gr2;
      r.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    });
  }

  // sand-sized speckle in the paste (light and dark 1-2px dots)
  for (let i = 0; i < 90000; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const k = rnd();
    g.fillStyle = k > 0.62 ? "rgba(235,236,232,0.35)" : k > 0.3 ? "rgba(20,22,24,0.35)" : "rgba(150,154,152,0.30)";
    g.fillRect(x, y, 1 + (rnd() > 0.7 ? 1 : 0), 1 + (rnd() > 0.85 ? 1 : 0));
  }

  // pebbles: smooth rounded ovals, mostly tiny, some medium, a few large
  const PEBBLES = 36000;
  for (let i = 0; i < PEBBLES; i++) {
    const k = rnd();
    let rad: number;
    if (k > 0.985) rad = 8 + rnd() * 7; // large
    else if (k > 0.88) rad = 4 + rnd() * 4; // medium
    else rad = 1.2 + Math.pow(rnd(), 1.6) * 3.2; // small
    const x = rnd() * S;
    const y = rnd() * S;
    const rx = rad;
    const ry = rad * (0.55 + rnd() * 0.4);
    const rot = rnd() * Math.PI;
    const colr = pickAggregate(rnd());
    const alpha = 0.82 + rnd() * 0.18;
    wrapped(x, y, rad, (ox, oy) => {
      g.beginPath();
      if (rad < 1.8 && rnd() > 0.5) {
        // tiny angular chips
        const a = rnd() * Math.PI;
        g.moveTo(x + ox + Math.cos(a) * rx, y + oy + Math.sin(a) * rx);
        g.lineTo(x + ox + Math.cos(a + 2.1) * ry, y + oy + Math.sin(a + 2.1) * ry);
        g.lineTo(x + ox + Math.cos(a + 4.0) * rx, y + oy + Math.sin(a + 4.0) * rx);
        g.closePath();
      } else {
        g.ellipse(x + ox, y + oy, rx, ry, rot, 0, Math.PI * 2);
      }
      g.fillStyle = colr;
      g.globalAlpha = alpha;
      g.fill();
      g.globalAlpha = 1;
      // polished pebbles: faint lighter rim on the bigger ones
      if (rad > 4.5) {
        g.strokeStyle = "rgba(255,255,255,0.12)";
        g.lineWidth = 1;
        g.stroke();
      }
      // pebbles are polished as smooth as the paste (a little smoother)
      r.beginPath();
      r.ellipse(x + ox, y + oy, rx, ry, rot, 0, Math.PI * 2);
      r.fillStyle = "rgb(46,46,46)";
      r.fill();
    });
  }

  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  const rough = new THREE.CanvasTexture(rgh);
  for (const t of [map, rough]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(FLOOR_SIZE / TILE_M, FLOOR_SIZE / TILE_M);
  }
  return { map, rough };
}

/**
 * Custom "room" for the floor to reflect: a grey ceiling with rows of warm lights
 * (they become long blurred vertical streaks on the glossy floor) and a few
 * pale window panels far away on the left.
 */
function makeReflectionRoom() {
  const room = new THREE.Scene();
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(80, 24, 80),
    new THREE.MeshBasicMaterial({ color: new THREE.Color("#5c6061"), side: THREE.BackSide })
  );
  shell.position.y = 8;
  room.add(shell);

  const warm = new THREE.MeshBasicMaterial({ color: new THREE.Color(7.5, 5.2, 2.6) });
  const lightGeo = new THREE.BoxGeometry(0.9, 0.12, 0.9);
  const xs = [-9, -4.5, 0, 4.5, 9];
  const zs = [-6, -10, -15, -21];
  for (const z of zs) {
    for (const x of xs) {
      if (Math.abs(x) < 0.1 && z === -6) continue;
      const m = new THREE.Mesh(lightGeo, warm);
      m.position.set(x + (z % 2 ? 1.2 : 0), 4.6, z);
      room.add(m);
    }
  }
  // lights nearer the viewer, so the foreground shows a few too
  for (const [x, z] of [
    [-3, -1],
    [3.5, 0],
    [7, -2],
  ] as [number, number][]) {
    const m = new THREE.Mesh(lightGeo, warm);
    m.position.set(x, 4.6, z);
    room.add(m);
  }

  // pale daylight panels (windows) far away, mostly on the left
  const day = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.8, 4.2) });
  const winGeo = new THREE.BoxGeometry(1.3, 5, 0.1);
  for (const x of [-14, -11.5, -9, -2.5, 3]) {
    const w = new THREE.Mesh(winGeo, day);
    w.position.set(x, 2.5, -30);
    room.add(w);
  }
  return room;
}

export default function PolishedFloor() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene(); // transparent canvas; fog blends the far floor into the page
    scene.fog = new THREE.Fog(FADE_COLOR, 9, 26);

    const camera = new THREE.PerspectiveCamera(40, mount.clientWidth / mount.clientHeight, 0.05, 80);
    camera.position.set(0.3, 1.35, 2.7);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    mount.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = makeReflectionRoom();
    scene.environment = pmrem.fromScene(room, 0.0).texture;
    scene.environmentIntensity = 1.0;
    room.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });

    // gentle fill so the paste never goes flat black away from the reflections
    scene.add(new THREE.HemisphereLight(0xdfe6ea, 0x707472, 0.55));

    /* ---------------- floor ---------------- */
    const { map, rough } = makeFloorMaps();
    track(map);
    track(rough);
    const aniso = renderer.capabilities.getMaxAnisotropy();
    map.anisotropy = rough.anisotropy = aniso;

    const floorMat = track(
      new THREE.MeshPhysicalMaterial({
        map,
        roughnessMap: rough,
        roughness: 1,
        metalness: 0,
        clearcoat: 0.5,
        clearcoatRoughness: 0.1,
        envMapIntensity: 1.25,
      })
    );
    const floorGeo = track(new THREE.PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE));
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    /* ---------------- controls / loop ---------------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, -1.0);
    controls.enableDamping = true;
    controls.minDistance = 0.4;
    controls.maxDistance = 8;
    controls.maxPolarAngle = Math.PI / 2 - 0.04; // stay above the floor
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