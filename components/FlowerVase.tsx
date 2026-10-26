"use client";

// sofa-app/components/FlowerVase.tsx
// Loose bouquet of orange poppies, coral/peach blooms, pink ranunculus pompoms and buds with green leaves,
// in a round-bellied painted ceramic vase with handles. Transparent background.
// Set SHOW_SHADOW = true for a soft contact shadow.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const SHOW_SHADOW = false;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Petal / leaf geometry (concave side faces -z)                       */
/* ------------------------------------------------------------------ */
function petalGeo(w: number, L: number, cup: number, curl: number, base: string, tip: string, seed = 1, edge?: string) {
  const r = rng(seed);
  const nx = 8,
    ny = 10;
  const pos: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const c0 = new THREE.Color(base),
    c1 = new THREE.Color(tip),
    ce = edge ? new THREE.Color(edge) : null;
  const c = new THREE.Color();
  const wob = r() * 6;
  for (let j = 0; j <= ny; j++) {
    const t = j / ny;
    const halfW = (w / 2) * Math.pow(Math.sin(Math.PI * (0.1 + 0.88 * Math.pow(t, 0.8))), 0.5);
    for (let i = 0; i <= nx; i++) {
      const s = (i / nx) * 2 - 1;
      const x = s * halfW;
      const y = t * L;
      const z = -cup * s * s * w * 0.6 - curl * t * t * L; // cup + tip curling back
      const crinkle = Math.sin(t * 9 + s * 3 + wob) * 0.0008 * (w / 0.06);
      pos.push(x, y, z + crinkle);
      c.copy(c0).lerp(c1, Math.pow(t, 0.9));
      if (ce) c.lerp(ce, Math.pow(Math.abs(s), 3) * t * 0.6);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i,
        b = a + nx + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function leafGeo(w: number, L: number, base: string, tip: string, droop: number, seed = 1) {
  const r = rng(seed);
  const nx = 6,
    ny = 14;
  const pos: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const c0 = new THREE.Color(base),
    c1 = new THREE.Color(tip),
    c = new THREE.Color();
  const jag = r() * 5;
  for (let j = 0; j <= ny; j++) {
    const t = j / ny;
    const halfW = (w / 2) * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.85) + 0.0006;
    for (let i = 0; i <= nx; i++) {
      const s = (i / nx) * 2 - 1;
      const x = s * halfW;
      const y = t * L;
      const z = -Math.abs(s) * halfW * 0.5 - droop * t * t * L + Math.sin(t * 12 + jag) * 0.0007 * Math.abs(s);
      pos.push(x, y, z);
      c.copy(c0).lerp(c1, t * 0.8);
      const rib = 1 - Math.exp(-Math.abs(s) * 8) * 0.0;
      col.push(c.r * rib, c.g * rib, c.b * rib);
    }
  }
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i,
        b = a + nx + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ------------------------------------------------------------------ */
/* Painted vase texture                                                */
/* ------------------------------------------------------------------ */
function makeVaseTexture() {
  const r = rng(9);
  const W = 1024,
    H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#efe4cd");
  bg.addColorStop(1, "#e2d2b4");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(120,95,60,${0.03 + r() * 0.05})`;
    g.fillRect(r() * W, r() * H, 2, 2);
  }
  const line = (y: number, col: string, wd: number) => {
    g.strokeStyle = col;
    g.lineWidth = wd;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  };
  line(215, "#5a4630", 5);
  line(228, "#5a4630", 2);
  line(385, "#5a4630", 2);
  line(398, "#5a4630", 5);
  const flower = (x: number, y: number, s: number, col: string) => {
    g.fillStyle = col;
    for (let k = 0; k < 6; k++) {
      g.save();
      g.translate(x, y);
      g.rotate((k * Math.PI) / 3);
      g.beginPath();
      g.ellipse(0, -16 * s, 7 * s, 15 * s, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#c98a2a";
    g.beginPath();
    g.arc(x, y, 5 * s, 0, Math.PI * 2);
    g.fill();
  };
  const sprig = (x: number, y: number, s: number) => {
    g.strokeStyle = "#5b6b4a";
    g.fillStyle = "#6a7d55";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y + 40 * s);
    g.quadraticCurveTo(x + 8 * s, y, x, y - 36 * s);
    g.stroke();
    for (let k = 0; k < 4; k++)
      for (const sd of [-1, 1]) {
        g.beginPath();
        g.ellipse(x + sd * 11 * s, y + 24 * s - k * 17 * s, 11 * s, 4.5 * s, sd * -0.7, 0, Math.PI * 2);
        g.fill();
      }
  };
  const steps = 8;
  for (let i = 0; i < steps; i++) {
    const x = (i + 0.5) * (W / steps);
    flower(x, 302, 1.35, i % 2 ? "#3c5168" : "#4a5c72");
    sprig(x - W / steps / 2, 300, 1.1);
    flower(x + 40, 255, 0.55, "#7b4f2d");
    flower(x - 40, 350, 0.55, "#7b4f2d");
  }
  // small motifs on the shoulder
  for (let i = 0; i < 12; i++) flower(i * (W / 12) + 40, 110, 0.5, "#3c5168");
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ------------------------------------------------------------------ */
/* Flower builders (axis = +Y)                                         */
/* ------------------------------------------------------------------ */
type Ring = { n: number; tilt: number; scale: number; off: number; rise: number };

function bloom(geos: THREE.BufferGeometry[], rings: Ring[], mat: THREE.Material, r: () => number) {
  const g = new THREE.Group();
  rings.forEach((ring, ri) => {
    for (let k = 0; k < ring.n; k++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = ring.off + (k / ring.n) * Math.PI * 2 + (r() - 0.5) * 0.25;
      pivot.position.y = ring.rise;
      const m = new THREE.Mesh(geos[(ri + k) % geos.length], mat);
      m.rotation.x = ring.tilt + (r() - 0.5) * 0.12;
      m.scale.setScalar(ring.scale * (0.92 + r() * 0.16));
      pivot.add(m);
      g.add(pivot);
    }
  });
  return g;
}

/* ------------------------------------------------------------------ */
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

    const rand = rng(77);
    const geoms: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const track = <T extends THREE.BufferGeometry>(g: T) => (geoms.push(g), g);

    /* ---------- vase ---------- */
    const vaseTex = makeVaseTexture();
    const vaseMat = new THREE.MeshPhysicalMaterial({ map: vaseTex, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
    mats.push(vaseMat);
    const prof = new THREE.SplineCurve([
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.05, 0.0),
      new THREE.Vector2(0.074, 0.012),
      new THREE.Vector2(0.099, 0.042),
      new THREE.Vector2(0.108, 0.078),
      new THREE.Vector2(0.098, 0.113),
      new THREE.Vector2(0.066, 0.147),
      new THREE.Vector2(0.046, 0.17),
      new THREE.Vector2(0.044, 0.184),
      new THREE.Vector2(0.056, 0.2),
      new THREE.Vector2(0.054, 0.206),
      new THREE.Vector2(0.04, 0.2),
      new THREE.Vector2(0.036, 0.185),
    ]);
    const vase = new THREE.Mesh(track(new THREE.LatheGeometry(prof.getPoints(64), 72)), vaseMat);
    vase.castShadow = vase.receiveShadow = SHOW_SHADOW;
    scene.add(vase);

    const handleGeo = track(new THREE.TorusGeometry(0.04, 0.0085, 12, 28, Math.PI * 1.15));
    for (const sx of [-1, 1]) {
      const h = new THREE.Mesh(handleGeo, vaseMat);
      h.position.set(sx * 0.074, 0.126, 0);
      h.rotation.z = sx < 0 ? Math.PI - (Math.PI * 1.15) / 2 : -(Math.PI * 1.15) / 2;
      scene.add(h);
    }

    /* ---------- petal sets ---------- */
    const mk = (m: THREE.Material) => (mats.push(m), m);
    const petalMat = mk(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.62 }));
    const leafMat = mk(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.65 }));
    const stemMat = mk(new THREE.MeshStandardMaterial({ color: "#547f3a", roughness: 0.7 }));
    const stamenMat = mk(new THREE.MeshStandardMaterial({ color: "#2f2012", roughness: 0.8 }));
    const centerMat = mk(new THREE.MeshStandardMaterial({ color: "#e9a21f", roughness: 0.7 }));

    // open poppy-like blooms: base yellow -> tip orange/coral/peach
    const poppyTints: [string, string, string][] = [
      ["#f6b01c", "#ee6a1c", "#d9531a"], // orange
      ["#f7b12a", "#ef7a24", "#e2601d"],
      ["#f2a23a", "#e8593a", "#cf3f2d"], // coral
      ["#f6bb5a", "#f4a261", "#e98c4a"], // peach
    ];
    const poppyGeos = poppyTints.map((t, i) => [
      track(petalGeo(0.075, 0.07, 0.22, 0.25, t[0], t[1], 10 + i, t[2])),
      track(petalGeo(0.07, 0.066, 0.2, 0.3, t[0], t[1], 20 + i, t[2])),
      track(petalGeo(0.066, 0.06, 0.26, 0.2, t[0], t[1], 30 + i, t[2])),
    ]);

    // ranunculus pompoms and buds
    const pinkTints: [string, string, string][] = [
      ["#a52450", "#e0507f", "#c13a68"],
      ["#b03060", "#ee6f98", "#d04a78"],
      ["#c0305f", "#d94577", "#a82250"],
    ];
    const pinkGeos = pinkTints.map((t, i) => [
      track(petalGeo(0.036, 0.04, 0.5, 0.15, t[0], t[1], 40 + i, t[2])),
      track(petalGeo(0.034, 0.038, 0.55, 0.12, t[0], t[1], 50 + i, t[2])),
    ]);

    const makePoppy = (v: number) => {
      const g = bloom(
        poppyGeos[v],
        [
          { n: 6, tilt: 1.3, scale: 1.0, off: 0, rise: 0 },
          { n: 5, tilt: 0.95, scale: 0.92, off: 0.5, rise: 0.003 },
          { n: 5, tilt: 0.6, scale: 0.78, off: 0.2, rise: 0.006 },
        ],
        petalMat,
        rand
      );
      const disc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.014, 0.006, 20)), centerMat);
      disc.position.y = 0.01;
      g.add(disc);
      const sg = track(new THREE.SphereGeometry(0.0028, 6, 5));
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const st = new THREE.Mesh(sg, stamenMat);
        st.position.set(Math.cos(a) * 0.014, 0.014, Math.sin(a) * 0.014);
        g.add(st);
      }
      const pistil = new THREE.Mesh(track(new THREE.SphereGeometry(0.007, 10, 8)), stamenMat);
      pistil.position.y = 0.014;
      g.add(pistil);
      return g;
    };
    const makePompom = (v: number, s: number) => {
      const g = bloom(
        pinkGeos[v],
        [
          { n: 7, tilt: 1.15, scale: 1.0, off: 0, rise: 0 },
          { n: 6, tilt: 0.9, scale: 0.88, off: 0.4, rise: 0.004 },
          { n: 6, tilt: 0.66, scale: 0.74, off: 0.1, rise: 0.008 },
          { n: 5, tilt: 0.42, scale: 0.6, off: 0.7, rise: 0.012 },
          { n: 4, tilt: 0.2, scale: 0.46, off: 0.3, rise: 0.016 },
        ],
        petalMat,
        rand
      );
      g.scale.setScalar(s);
      return g;
    };

    /* ---------- arrange the bouquet ---------- */
    const C = new THREE.Vector3(0.015, 0.25, 0);
    const R0 = 0.2;
    const CAP = 1.5;
    const types: ("poppy" | "pom" | "bud")[] = [];
    for (let i = 0; i < 8; i++) types.push("poppy");
    for (let i = 0; i < 6; i++) types.push("pom");
    for (let i = 0; i < 4; i++) types.push("bud");
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }
    const N = types.length;
    const leafTints: [string, string][] = [
      ["#2f5d27", "#5a9040"],
      ["#3a6b2c", "#6aa045"],
      ["#2a5222", "#4f8537"],
    ];
    const leafGeos = leafTints.map((t, i) => track(leafGeo(0.042, 0.115, t[0], t[1], 0.35, 70 + i)));
    const UP = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion();
    const leafSpots: { p: THREE.Vector3; n: THREE.Vector3 }[] = [];
    const stems = new THREE.Group();

    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const cosPhi = 1 - u * (1 - Math.cos(CAP));
      const phi = Math.acos(cosPhi);
      const theta = i * 2.39996 + (rand() - 0.5) * 0.5;
      const type = types[i];
      const R = R0 + (type === "bud" ? 0.07 : 0) + (rand() - 0.5) * 0.03;
      const n = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), cosPhi, Math.sin(phi) * Math.sin(theta));
      const P = C.clone().addScaledVector(n, R);

      const fl = type === "poppy" ? makePoppy(Math.floor(rand() * poppyGeos.length)) : makePompom(Math.floor(rand() * pinkGeos.length), type === "bud" ? 0.55 : 1);
      if (type === "poppy") fl.scale.setScalar(0.9 + rand() * 0.3);
      q.setFromUnitVectors(UP, n.clone().add(new THREE.Vector3(0, 0.15, 0)).normalize());
      fl.quaternion.copy(q);
      fl.position.copy(P);
      scene.add(fl);

      const mouth = new THREE.Vector3(n.x * 0.025, 0.2, n.z * 0.025);
      const bottom = new THREE.Vector3(n.x * 0.02, 0.04, n.z * 0.02);
      const base = P.clone().addScaledVector(n, -0.01);
      const mid = mouth.clone().lerp(base, 0.55);
      mid.addScaledVector(new THREE.Vector3(0, 1, 0), 0.02);
      const curve = new THREE.CatmullRomCurve3([bottom, mouth, mid, base]);
      const tube = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 16, type === "bud" ? 0.0022 : 0.003, 6)), stemMat);
      stems.add(tube);
      leafSpots.push({ p: curve.getPoint(0.42 + rand() * 0.2), n });
      if (rand() > 0.4) leafSpots.push({ p: curve.getPoint(0.3 + rand() * 0.2), n });
    }
    scene.add(stems);

    // leaves poking out between the blooms
    leafSpots.forEach((l, i) => {
      const leaf = new THREE.Mesh(leafGeos[i % leafGeos.length], leafMat);
      leaf.position.copy(l.p);
      leaf.rotation.order = "YXZ";
      const yaw = Math.atan2(l.n.x, l.n.z) + (rand() - 0.5) * 1.3;
      leaf.rotation.set(0.5 + rand() * 0.6, yaw, (rand() - 0.5) * 0.5);
      leaf.scale.setScalar(0.85 + rand() * 0.6);
      scene.add(leaf);
    });

    let ground: THREE.Mesh | null = null;
    if (SHOW_SHADOW) {
      ground = new THREE.Mesh(track(new THREE.PlaneGeometry(4, 4)), new THREE.ShadowMaterial({ opacity: 0.18 }));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);
    }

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
      geoms.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      vaseTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
