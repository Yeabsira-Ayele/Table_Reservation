"use client";

// sofa-app/components/ArecaPalm.tsx
// Areca palm in a two-tone planter (white upper band, textured taupe lower band).
// Arching fronds with paired, V-folded leaflets, thick fused canes and one upright new spear.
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

/** Horizontal wood-grain look for the lower half of the planter. */
function makeGrainTexture() {
  const W = 256;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const rnd = rng(3);
  g.fillStyle = "#a99c87";
  g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 1) {
    const r = rnd();
    if (r < 0.55) continue;
    g.fillStyle = r > 0.8 ? "rgba(70,58,42,0.28)" : r > 0.7 ? "rgba(235,224,205,0.30)" : "rgba(110,95,75,0.20)";
    g.fillRect(0, y, W, 1 + (rnd() > 0.7 ? 1 : 0));
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/** Dark, coarse potting-mix texture. */
function makeSoilTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rnd = rng(9);
  g.fillStyle = "#3a2417";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1800; i++) {
    const r = rnd();
    g.fillStyle = r > 0.66 ? "#5b3a24" : r > 0.33 ? "#2a190f" : "#4a2e1c";
    g.beginPath();
    g.arc(rnd() * S, rnd() * S, 1 + rnd() * 3.2, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type Frond = { phi: number; a0: number; a1: number; L: number; leaf: number };

export default function ArecaPalm() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene(); // no background -> transparent

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.05, 20);
    camera.position.set(0.3, 0.5, 1.8);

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

    const rand = rng(23);
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };

    /* ---------------- planter ---------------- */
    const POT_H = 0.195;
    const SPLIT = 0.108; // where white band meets the taupe band
    const SOIL_Y = 0.18;
    const potR = (y: number) => 0.066 + 0.024 * Math.pow(y / POT_H, 0.9);
    const WALL = 0.004;

    const lower = new THREE.Path();
    lower.moveTo(0, 0);
    lower.lineTo(potR(0) - 0.006, 0);
    lower.quadraticCurveTo(potR(0), 0, potR(0.006), 0.006);
    for (let k = 1; k <= 8; k++) {
      const y = 0.006 + ((SPLIT - 0.006) * k) / 8;
      lower.lineTo(potR(y), y);
    }
    const lowerGeo = track(new THREE.LatheGeometry(lower.getPoints(24), 72));
    const grainTex = track(makeGrainTexture());
    const lowerMat = track(
      new THREE.MeshStandardMaterial({ map: grainTex, roughness: 0.7, side: THREE.DoubleSide })
    );
    scene.add(new THREE.Mesh(lowerGeo, lowerMat));

    const upper = new THREE.Path();
    upper.moveTo(potR(SPLIT), SPLIT);
    for (let k = 1; k <= 8; k++) {
      const y = SPLIT + ((POT_H - SPLIT) * k) / 8;
      upper.lineTo(potR(y), y);
    }
    upper.quadraticCurveTo(potR(POT_H) - WALL / 2, POT_H + 0.002, potR(POT_H) - WALL, POT_H - 0.001);
    upper.lineTo(potR(POT_H - 0.02) - WALL, POT_H - 0.02);
    const upperGeo = track(new THREE.LatheGeometry(upper.getPoints(24), 72));
    const upperMat = track(
      new THREE.MeshStandardMaterial({ color: "#f3f2ed", roughness: 0.32, side: THREE.DoubleSide })
    );
    scene.add(new THREE.Mesh(upperGeo, upperMat));

    // inner wall below the rim so the soil reads as sitting inside
    const innerGeo = track(
      new THREE.CylinderGeometry(potR(POT_H) - WALL, potR(SOIL_Y) - WALL, POT_H - SOIL_Y, 72, 1, true)
    );
    const inner = new THREE.Mesh(innerGeo, upperMat);
    inner.position.y = (POT_H + SOIL_Y) / 2;
    scene.add(inner);

    const soilTex = track(makeSoilTexture());
    const soilGeo = track(new THREE.CircleGeometry(potR(SOIL_Y) - WALL + 0.003, 64));
    const soil = new THREE.Mesh(soilGeo, track(new THREE.MeshStandardMaterial({ map: soilTex, roughness: 1 })));
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = SOIL_Y;
    scene.add(soil);

    /* ---------------- leaflet geometry (unit length, pointed, V-folded) ---------------- */
    const ROWS = 8;
    const HALF_W = 0.06;
    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];
    const cBase = new THREE.Color("#1c5420");
    const cTip = new THREE.Color("#4a9a2e");
    const cRib = new THREE.Color("#8cc063");
    const tmp = new THREE.Color();
    for (let i = 0; i <= ROWS; i++) {
      const t = i / ROWS;
      const w = HALF_W * Math.sin(Math.PI * Math.pow(t, 0.55)) + (i === 0 ? 0.004 : 0);
      for (let j = -1; j <= 1; j++) {
        const x = j * w;
        const z = Math.abs(j) * w * 0.55 - t * t * 0.12;
        positions.push(x, t, z);
        tmp.copy(cBase).lerp(cTip, Math.pow(t, 0.8));
        if (j === 0) tmp.lerp(cRib, 0.42);
        colors.push(tmp.r, tmp.g, tmp.b);
      }
    }
    for (let i = 0; i < ROWS; i++) {
      for (let j = 0; j < 2; j++) {
        const a = i * 3 + j;
        const b = a + 1;
        const c = a + 3;
        const d = a + 4;
        indices.push(a, c, b, b, c, d);
      }
    }
    const leafGeo = track(new THREE.BufferGeometry());
    leafGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    leafGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    leafGeo.setIndex(indices);
    leafGeo.computeVertexNormals();
    const leafMat = track(
      new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.5 })
    );

    /* ---------------- fronds ---------------- */
    const FRONDS: Frond[] = [
      { phi: Math.PI * 0.93, a0: 0.3, a1: 1.55, L: 0.66, leaf: 0.17 }, // big upper-left arch
      { phi: 0.22, a0: 0.4, a1: 1.5, L: 0.58, leaf: 0.16 }, // upper right
      { phi: Math.PI * 0.86, a0: 0.55, a1: 2.0, L: 0.52, leaf: 0.16 }, // lower left
      { phi: 0.04, a0: 0.85, a1: 2.0, L: 0.52, leaf: 0.15 }, // lower right
      { phi: Math.PI * 0.58, a0: 0.3, a1: 1.2, L: 0.48, leaf: 0.15 }, // front left
      { phi: -0.7, a0: 0.3, a1: 1.3, L: 0.5, leaf: 0.15 }, // back right
      { phi: Math.PI * 1.4, a0: 0.25, a1: 1.0, L: 0.44, leaf: 0.14 }, // back left
      { phi: 1.15, a0: 0.5, a1: 1.6, L: 0.44, leaf: 0.14 }, // front right
    ];
    const MAX_STATIONS = 30;
    const leaflets = new THREE.InstancedMesh(leafGeo, leafMat, FRONDS.length * MAX_STATIONS * 2);
    let n = 0;

    const caneMats = [
      track(new THREE.MeshStandardMaterial({ color: "#8aa650", roughness: 0.55 })),
      track(new THREE.MeshStandardMaterial({ color: "#78a044", roughness: 0.55 })),
      track(new THREE.MeshStandardMaterial({ color: "#5f9138", roughness: 0.55 })),
    ];
    const stems = new THREE.Group();

    const mat = new THREE.Matrix4();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    const col = new THREE.Color();
    const UPV = new THREE.Vector3(0, 1, 0);

    for (const f of FRONDS) {
      const R = new THREE.Vector3(Math.cos(f.phi), 0, Math.sin(f.phi));
      const S = new THREE.Vector3(-Math.sin(f.phi), 0, Math.cos(f.phi));
      const N = 28;
      const ds = f.L / N;
      const pts: THREE.Vector3[] = [];
      let r = 0.012;
      let y = SOIL_Y;
      for (let i = 0; i <= N; i++) {
        const s = i / N;
        pts.push(new THREE.Vector3(R.x * r, y, R.z * r));
        const alpha = f.a0 + (f.a1 - f.a0) * Math.pow(s, 2.2);
        r += Math.sin(alpha) * ds;
        y += Math.cos(alpha) * ds;
      }
      const curve = new THREE.CatmullRomCurve3(pts);

      // cane / rachis in three tapering sections
      const sections: [number, number, number][] = [
        [0, 0.28, 0.0068],
        [0.28, 0.55, 0.0044],
        [0.55, 1, 0.0022],
      ];
      sections.forEach(([t0, t1, radius], idx) => {
        const sp: THREE.Vector3[] = [];
        for (let k = 0; k <= 12; k++) sp.push(curve.getPointAt(t0 + ((t1 - t0) * k) / 12));
        const geo = track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 14, radius, 6));
        stems.add(new THREE.Mesh(geo, caneMats[idx]));
      });

      // paired leaflets along the upper part of the rachis
      const s0 = 0.44 + rand() * 0.08;
      const M = MAX_STATIONS;
      for (let j = 0; j < M; j++) {
        const sp = s0 + ((1 - s0) * (j + 0.5)) / M;
        const u = (sp - s0) / (1 - s0);
        const p = curve.getPointAt(sp);
        const T = curve.getTangentAt(sp).normalize();
        const U = new THREE.Vector3().crossVectors(S, T).normalize();
        for (const side of [-1, 1]) {
          const lenF = f.leaf * (0.18 + 0.82 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.65)), 0.8)) * (0.9 + rand() * 0.2);
          const gamma = 0.8 + rand() * 0.25;
          const dir = new THREE.Vector3()
            .addScaledVector(T, Math.cos(gamma))
            .addScaledVector(S, side * Math.sin(gamma))
            .addScaledVector(U, 0.28);
          dir.y -= 0.18 + 0.2 * u;
          dir.normalize();
          const Z = U.clone().addScaledVector(UPV, 0.6);
          Z.addScaledVector(dir, -Z.dot(dir)).normalize();
          const X = new THREE.Vector3().crossVectors(dir, Z).normalize();
          mat.makeBasis(X, dir, Z);
          quat.setFromRotationMatrix(mat);
          scl.set(lenF, lenF, lenF);
          mat.compose(p, quat, scl);
          leaflets.setMatrixAt(n, mat);
          col.setScalar(0.8 + rand() * 0.2);
          leaflets.setColorAt(n, col);
          n++;
        }
      }
    }
    leaflets.count = n;
    leaflets.instanceMatrix.needsUpdate = true;
    if (leaflets.instanceColor) leaflets.instanceColor.needsUpdate = true;
    scene.add(stems, leaflets);

    // fused base where the canes leave the soil
    const sheathGeo = track(new THREE.CylinderGeometry(0.015, 0.022, 0.06, 14));
    const sheath = new THREE.Mesh(sheathGeo, track(new THREE.MeshStandardMaterial({ color: "#7d6c44", roughness: 0.85 })));
    sheath.position.y = SOIL_Y + 0.025;
    scene.add(sheath);

    // new upright spear
    const spearGeo = track(new THREE.CylinderGeometry(0.0004, 0.0038, 0.56, 6));
    const spear = new THREE.Mesh(spearGeo, track(new THREE.MeshStandardMaterial({ color: "#4f8638", roughness: 0.5 })));
    spear.position.set(0.012, SOIL_Y + 0.28, -0.004);
    spear.rotation.z = -0.02;
    scene.add(spear);

    /* ---------------- controls / loop ---------------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.36, 0);
    controls.enableDamping = true;
    controls.minDistance = 0.5;
    controls.maxDistance = 4;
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
      leaflets.dispose();
      disposables.forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
