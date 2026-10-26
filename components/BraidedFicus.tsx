"use client";

// sofa-app/components/BraidedFicus.tsx
// Braided ficus tree: three twisted trunk strands, spreading branches with twigs and
// lots of small pointed leaves, in a round speckled stone planter topped with white pebbles.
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

/** Warm brown bark with streaks that run along the length of a tube. */
function makeBarkTexture() {
  const W = 128;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const rnd = rng(4);
  g.fillStyle = "#7a5a34";
  g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y++) {
    const r = rnd();
    g.fillStyle = r > 0.7 ? "rgba(40,24,10,0.45)" : r > 0.4 ? "rgba(150,112,68,0.4)" : "rgba(90,62,32,0.25)";
    g.fillRect(0, y, W, 1 + (rnd() > 0.6 ? 1 : 0));
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(30,18,8,0.35)" : "rgba(170,130,80,0.35)";
    g.fillRect(rnd() * W, rnd() * H, 6 + rnd() * 20, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Cream stone with fine dark speckles. */
function makeStoneTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rnd = rng(8);
  g.fillStyle = "#dcd2c2";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1400; i++) {
    const r = rnd();
    g.fillStyle = r > 0.6 ? "rgba(120,100,80,0.45)" : r > 0.25 ? "rgba(255,250,240,0.5)" : "rgba(80,70,60,0.5)";
    g.beginPath();
    g.arc(rnd() * S, rnd() * S, 0.6 + rnd() * 1.6, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = 8;
  return tex;
}

type Branch = { h: number; phi: number; L: number; a0: number; a1: number };

export default function BraidedFicus() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene(); // no background -> transparent

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.05, 20);
    camera.position.set(0.35, 0.65, 2.15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.8;
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(1.2, 2.4, 1.8);
    scene.add(key);

    const rand = rng(61);
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };
    const UPV = new THREE.Vector3(0, 1, 0);

    /* ---------------- planter ---------------- */
    const stoneTex = track(makeStoneTexture());
    const stoneMat = track(
      new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.92, side: THREE.DoubleSide })
    );
    const profile = new THREE.SplineCurve(
      [
        [0, 0],
        [0.05, 0],
        [0.07, 0.008],
        [0.095, 0.03],
        [0.11, 0.06],
        [0.116, 0.09],
        [0.113, 0.12],
        [0.106, 0.15],
        [0.1, 0.167],
        [0.096, 0.17],
        [0.092, 0.166],
        [0.092, 0.15],
      ].map(([x, y]) => new THREE.Vector2(x, y))
    );
    const potGeo = track(new THREE.LatheGeometry(profile.getPoints(60), 72));
    scene.add(new THREE.Mesh(potGeo, stoneMat));

    const BASE_Y = 0.15; // soil / pebble level
    const soilGeo = track(new THREE.CircleGeometry(0.093, 48));
    const soil = new THREE.Mesh(soilGeo, track(new THREE.MeshStandardMaterial({ color: "#3a2a1c", roughness: 1 })));
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = BASE_Y - 0.004;
    scene.add(soil);

    // white pebbles
    const PEBBLES = 280;
    const pebbleGeo = track(new THREE.IcosahedronGeometry(1, 0));
    const pebbleMat = track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }));
    const pebbles = new THREE.InstancedMesh(pebbleGeo, pebbleMat, PEBBLES);
    {
      const d = new THREE.Object3D();
      const c = new THREE.Color();
      let k = 0;
      while (k < PEBBLES) {
        const a = rand() * Math.PI * 2;
        const rr = Math.sqrt(rand()) * 0.09;
        if (rr < 0.03) continue; // keep clear of the trunk
        const s = 0.0055 + rand() * 0.006;
        d.position.set(Math.cos(a) * rr, BASE_Y + rand() * 0.004, Math.sin(a) * rr);
        d.scale.set(s * (1 + rand() * 0.4), s * 0.7, s * (1 + rand() * 0.4));
        d.rotation.set(rand() * 3, rand() * 3, rand() * 3);
        d.updateMatrix();
        pebbles.setMatrixAt(k, d.matrix);
        pebbles.setColorAt(k, c.set(rand() > 0.7 ? "#cfc6b8" : rand() > 0.4 ? "#f1ece2" : "#fbfaf6"));
        k++;
      }
      pebbles.instanceMatrix.needsUpdate = true;
      if (pebbles.instanceColor) pebbles.instanceColor.needsUpdate = true;
    }
    scene.add(pebbles);

    /* ---------------- bark + tube helper ---------------- */
    const barkTex = track(makeBarkTexture());
    const barkMat = track(new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.85 }));
    const woody = new THREE.Group();
    scene.add(woody);

    const addTube = (
      curve: THREE.Curve<THREE.Vector3>,
      sections: [number, number, number][],
      tubular = 14,
      radial = 7
    ) => {
      for (const [t0, t1, radius] of sections) {
        const sp: THREE.Vector3[] = [];
        for (let k = 0; k <= 10; k++) sp.push(curve.getPointAt(t0 + ((t1 - t0) * k) / 10));
        const geo = track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), tubular, radius, radial));
        woody.add(new THREE.Mesh(geo, barkMat));
      }
    };

    /* ---------------- braided trunk ---------------- */
    const TRUNK_H = 0.5;
    const trunkCenter = (h: number) =>
      new THREE.Vector3(-0.065 * Math.sin(Math.PI * h * 0.95), BASE_Y + TRUNK_H * h, 0.02 * Math.sin(h * 5));

    for (let k = 0; k < 3; k++) {
      const phase = (k * Math.PI * 2) / 3;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 90; i++) {
        const h = i / 90;
        const rho = 0.016 * (1 - 0.55 * h) + 0.002;
        const th = phase + Math.PI * 2 * 3.3 * Math.pow(h, 0.85);
        pts.push(trunkCenter(h).add(new THREE.Vector3(Math.cos(th) * rho, 0, Math.sin(th) * rho)));
      }
      addTube(
        new THREE.CatmullRomCurve3(pts),
        [
          [0, 0.3, 0.0115],
          [0.3, 0.65, 0.0088],
          [0.65, 1, 0.0062],
        ],
        60,
        8
      );
    }

    /* ---------------- leaves + twigs ---------------- */
    // pointed leaf: unit length, V-folded, vertex colour lightens along the midrib
    const ROWS = 7;
    const HALF_W = 0.34;
    const lp: number[] = [];
    const lc: number[] = [];
    const li: number[] = [];
    for (let i = 0; i <= ROWS; i++) {
      const t = i / ROWS;
      const w = HALF_W * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.9) * (1 - 0.25 * t) + (i === 0 ? 0.01 : 0);
      for (let j = -1; j <= 1; j++) {
        lp.push(j * w, t, Math.abs(j) * w * 0.35 - t * t * 0.1);
        const v = j === 0 ? 1.1 : 0.85;
        lc.push(v, v, v);
      }
    }
    for (let i = 0; i < ROWS; i++) {
      for (let j = 0; j < 2; j++) {
        const a = i * 3 + j;
        li.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
      }
    }
    const leafGeo = track(new THREE.BufferGeometry());
    leafGeo.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
    leafGeo.setAttribute("color", new THREE.Float32BufferAttribute(lc, 3));
    leafGeo.setIndex(li);
    leafGeo.computeVertexNormals();
    // unlit + not tone-mapped: leaves keep their exact green under any light or angle
    const leafMat = track(
      new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false })
    );
    const MAX_LEAVES = 6000;
    const leaves = new THREE.InstancedMesh(leafGeo, leafMat, MAX_LEAVES);
    let nLeaf = 0;

    const twigGeo = track(new THREE.CylinderGeometry(0.0009, 0.0019, 1, 4, 1, true));
    twigGeo.translate(0, 0.5, 0);
    const twigMat = track(new THREE.MeshStandardMaterial({ color: "#6a5035", roughness: 0.8 }));
    const MAX_TWIGS = 2200;
    const twigs = new THREE.InstancedMesh(twigGeo, twigMat, MAX_TWIGS);
    let nTwig = 0;

    const cDark = new THREE.Color("#1f5a2a");
    const cMid = new THREE.Color("#2f7a32");
    const cLime = new THREE.Color("#6fb83a");
    const m4 = new THREE.Matrix4();
    const q4 = new THREE.Quaternion();
    const s3 = new THREE.Vector3();
    const col = new THREE.Color();

    const addLeaf = (p: THREE.Vector3, d: THREE.Vector3, size: number, limeChance: number) => {
      if (nLeaf >= MAX_LEAVES) return;
      const dir = d.clone();
      dir.y -= 0.12;
      dir.normalize();
      const Z = UPV.clone().addScaledVector(dir, -UPV.dot(dir));
      if (Z.lengthSq() < 1e-4) Z.set(0, 0, 1);
      Z.normalize();
      const X = new THREE.Vector3().crossVectors(dir, Z).normalize();
      m4.makeBasis(X, dir, Z);
      q4.setFromRotationMatrix(m4);
      s3.set(size, size, size);
      m4.compose(p, q4, s3);
      leaves.setMatrixAt(nLeaf, m4);
      const r = rand();
      col.copy(r < limeChance ? cLime : r < limeChance + 0.25 ? cMid : cDark).multiplyScalar(0.85 + rand() * 0.3);
      leaves.setColorAt(nLeaf, col);
      nLeaf++;
    };

    const addTwigSeg = (a: THREE.Vector3, b: THREE.Vector3) => {
      if (nTwig >= MAX_TWIGS) return;
      const dir = b.clone().sub(a);
      const len = dir.length();
      if (len < 1e-5) return;
      q4.setFromUnitVectors(UPV, dir.divideScalar(len));
      s3.set(1, len, 1);
      m4.compose(a, q4, s3);
      twigs.setMatrixAt(nTwig++, m4);
    };

    const sideOf = (d: THREE.Vector3) => {
      const s = new THREE.Vector3().crossVectors(d, UPV);
      if (s.lengthSq() < 1e-3) s.set(1, 0, 0);
      return s.normalize();
    };

    const growTwig = (p0: THREE.Vector3, d0: THREE.Vector3, len: number) => {
      const e1 = p0.clone().addScaledVector(d0, len * 0.55);
      const d1 = d0.clone();
      d1.y -= 0.12;
      d1.x += (rand() - 0.5) * 0.3;
      d1.z += (rand() - 0.5) * 0.3;
      d1.normalize();
      const e2 = e1.clone().addScaledVector(d1, len * 0.45);
      addTwigSeg(p0, e1);
      addTwigSeg(e1, e2);
      const at = (u: number) => (u < 0.55 ? p0.clone().lerp(e1, u / 0.55) : e1.clone().lerp(e2, (u - 0.55) / 0.45));
      const sd = sideOf(d1);
      let sgn = rand() > 0.5 ? 1 : -1;
      for (const u of [0.3, 0.5, 0.7, 0.88]) {
        for (const o of [1, -1]) {
          const g = 0.6 + rand() * 0.5;
          const ld = d1.clone().multiplyScalar(Math.cos(g)).addScaledVector(sd, o * sgn * Math.sin(g));
          addLeaf(at(u), ld, (0.034 + rand() * 0.03) * (1.1 - 0.4 * u), 0.1 + 0.3 * u);
        }
        sgn = -sgn;
      }
      addLeaf(e2, d1, 0.04 + rand() * 0.025, 0.4);
    };

    /* ---------------- branches ---------------- */
    const BRANCHES: Branch[] = [
      { h: 0.38, phi: 0.1, L: 0.27, a0: 1.05, a1: 1.25 },
      { h: 0.46, phi: Math.PI * 0.95, L: 0.13, a0: 1.2, a1: 1.5 },
      { h: 0.66, phi: Math.PI * 0.9, L: 0.33, a0: 0.9, a1: 1.3 },
      { h: 0.64, phi: 0.25, L: 0.3, a0: 0.8, a1: 1.2 },
      { h: 0.8, phi: Math.PI * 1.05, L: 0.3, a0: 0.85, a1: 1.4 },
      { h: 0.82, phi: 0.05, L: 0.34, a0: 0.85, a1: 1.25 },
      { h: 0.92, phi: Math.PI * 0.85, L: 0.28, a0: 0.7, a1: 1.2 },
      { h: 0.95, phi: 0.3, L: 0.3, a0: 0.65, a1: 1.1 },
      { h: 1.0, phi: Math.PI * 0.6, L: 0.3, a0: 0.5, a1: 1.0 },
      { h: 1.0, phi: -0.6, L: 0.3, a0: 0.5, a1: 1.0 },
      { h: 1.0, phi: Math.PI * 1.45, L: 0.3, a0: 0.35, a1: 0.9 },
      { h: 1.0, phi: 1.2, L: 0.27, a0: 0.2, a1: 0.7 },
      { h: 1.0, phi: 3.6, L: 0.24, a0: 0.15, a1: 0.5 },
    ];

    for (const b of BRANCHES) {
      const R = new THREE.Vector3(Math.cos(b.phi), 0, Math.sin(b.phi));
      const S = new THREE.Vector3(-Math.sin(b.phi), 0, Math.cos(b.phi));
      const start = trunkCenter(b.h).addScaledVector(R, 0.012);
      const N = 24;
      const ds = b.L / N;
      const wob = rand() * 6;
      const pts: THREE.Vector3[] = [];
      let r = 0;
      let y = 0;
      for (let i = 0; i <= N; i++) {
        const s = i / N;
        const p = start.clone().addScaledVector(R, r).addScaledVector(S, 0.04 * Math.sin(s * 3.1 + wob) * s);
        p.y += y;
        pts.push(p);
        const alpha = b.a0 + (b.a1 - b.a0) * Math.pow(s, 1.5);
        r += Math.sin(alpha) * ds;
        y += Math.cos(alpha) * ds;
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      addTube(
        curve,
        [
          [0, 0.4, 0.0055],
          [0.4, 0.75, 0.0038],
          [0.75, 1, 0.0024],
        ],
        12,
        6
      );

      // twigs + leaves along the branch
      const TW = 20;
      for (let i = 0; i < TW; i++) {
        const sp = 0.18 + (0.82 * (i + 0.5)) / TW;
        const u = (sp - 0.18) / 0.82;
        const p = curve.getPointAt(sp);
        const T = curve.getTangentAt(sp).normalize();
        const sd = sideOf(T);
        const side = i % 2 === 0 ? 1 : -1;
        const g = 0.8 + rand() * 0.3;
        const td = T.clone().multiplyScalar(Math.cos(g)).addScaledVector(sd, side * Math.sin(g));
        td.y += 0.22;
        td.normalize();
        const tl = 0.14 * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1))) * Math.sqrt(b.L / 0.3);
        growTwig(p, td, tl);
        // a leaf straight off the branch on the other side
        const od = T.clone().multiplyScalar(Math.cos(g)).addScaledVector(sd, -side * Math.sin(g));
        addLeaf(p, od, 0.04 + rand() * 0.025, 0.15 + 0.3 * u);
      }
      // leafy tip
      const tip = curve.getPointAt(1);
      const tipD = curve.getTangentAt(1).normalize();
      const tsd = sideOf(tipD);
      for (let k = 0; k < 5; k++) {
        const o = (k - 2) * 0.35;
        addLeaf(tip, tipD.clone().addScaledVector(tsd, o).normalize(), 0.045 + rand() * 0.025, 0.45);
      }
    }

    leaves.count = nLeaf;
    leaves.instanceMatrix.needsUpdate = true;
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    twigs.count = nTwig;
    twigs.instanceMatrix.needsUpdate = true;
    scene.add(twigs, leaves);

    /* ---------------- controls / loop ---------------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.5, 0);
    controls.enableDamping = true;
    controls.minDistance = 0.5;
    controls.maxDistance = 5;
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
      leaves.dispose();
      twigs.dispose();
      pebbles.dispose();
      disposables.forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}