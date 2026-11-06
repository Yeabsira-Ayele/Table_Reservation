"use client";

// sofa-app/components/LushFicus.tsx
// Standard-form ficus: one knobby bare trunk and a full, round crown of big broad leaves
// (veined, slightly folded, tips drooping) laid over the dome like scales, in a tapered
// mustard planter with bark-chip soil.
// Leaves use an unlit material so they stay the same green under any light.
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

/** Grey-brown bark with fine streaks along the length. */
function makeBarkTexture() {
  const W = 128;
  const H = 256;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const rnd = rng(6);
  g.fillStyle = "#9a7f5c";
  g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y++) {
    const r = rnd();
    g.fillStyle = r > 0.7 ? "rgba(60,42,24,0.4)" : r > 0.4 ? "rgba(200,170,125,0.35)" : "rgba(120,92,60,0.25)";
    g.fillRect(0, y, W, 1 + (rnd() > 0.6 ? 1 : 0));
  }
  for (let i = 0; i < 220; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(40,26,12,0.35)" : "rgba(210,180,135,0.35)";
    g.fillRect(rnd() * W, rnd() * H, 5 + rnd() * 18, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Mustard glazed-stone look with fine speckles. */
function makePotTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rnd = rng(12);
  g.fillStyle = "#d8a936";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 1600; i++) {
    const r = rnd();
    g.fillStyle = r > 0.6 ? "rgba(255,230,150,0.5)" : r > 0.25 ? "rgba(170,120,30,0.45)" : "rgba(110,75,25,0.45)";
    g.beginPath();
    g.arc(rnd() * S, rnd() * S, 0.5 + rnd() * 1.5, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = 8;
  return tex;
}

/** Dark potting mix with bark chips. */
function makeSoilTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rnd = rng(9);
  g.fillStyle = "#33200f";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2000; i++) {
    const r = rnd();
    g.fillStyle = r > 0.8 ? "#8a5a34" : r > 0.5 ? "#5a3a20" : r > 0.25 ? "#24140a" : "#4a2e18";
    g.beginPath();
    g.arc(rnd() * S, rnd() * S, 0.8 + rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Broad ovate ficus leaf on a transparent canvas: near-white so the per-leaf colour tints it,
 * with a bright midrib, curved side veins, darker edges and a soft glossy highlight.
 * Tip is at the top of the canvas.
 */
function makeLeafTexture() {
  const W = 256;
  const H = 320;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const cx = W / 2;
  const N = 48;
  const edge = (side: 1 | -1, i: number) => {
    const t = i / N;
    const y = H - 6 - t * (H - 12);
    const w = 100 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.85) * (1 - 0.22 * t);
    return { x: cx + side * w, y };
  };
  g.beginPath();
  g.moveTo(cx, H - 4);
  for (let i = 1; i <= N; i++) {
    const p = edge(1, i);
    g.lineTo(p.x, p.y);
  }
  for (let i = N; i >= 0; i--) {
    const p = edge(-1, i);
    g.lineTo(p.x, p.y);
  }
  g.closePath();
  const gx = g.createLinearGradient(cx - 100, 0, cx + 100, 0);
  gx.addColorStop(0, "#bdbdbd");
  gx.addColorStop(0.5, "#ffffff");
  gx.addColorStop(1, "#bdbdbd");
  g.fillStyle = gx;
  g.fill();
  g.save();
  g.clip();
  // darker toward the base
  const gy = g.createLinearGradient(0, H, 0, 0);
  gy.addColorStop(0, "rgba(0,0,0,0.22)");
  gy.addColorStop(0.6, "rgba(0,0,0,0)");
  g.fillStyle = gy;
  g.fillRect(0, 0, W, H);
  // glossy highlight on one side
  const hl = g.createRadialGradient(cx - 38, 120, 6, cx - 38, 120, 90);
  hl.addColorStop(0, "rgba(255,255,255,0.35)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = hl;
  g.fillRect(0, 0, W, H);
  g.lineCap = "round";
  // side veins: dark groove then bright line
  for (let y = H - 44; y > 50; y -= 21) {
    for (const s of [-1, 1]) {
      const ex = cx + s * (82 - (H - y) * 0.12);
      const ey = y - 58;
      g.strokeStyle = "rgba(0,0,0,0.16)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(cx, y);
      g.quadraticCurveTo(cx + s * 44, y - 6, ex, ey);
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.6)";
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(cx, y - 2);
      g.quadraticCurveTo(cx + s * 44, y - 8, ex, ey - 2);
      g.stroke();
    }
  }
  // midrib
  g.strokeStyle = "rgba(0,0,0,0.2)";
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(cx, H - 4);
  g.lineTo(cx, 14);
  g.stroke();
  g.strokeStyle = "#ffffff";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx, H - 4);
  g.lineTo(cx, 16);
  g.stroke();
  g.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export default function LushFicus() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene(); // no background -> transparent

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.05, 20);
    camera.position.set(0.25, 0.55, 2.15);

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

    const rand = rng(88);
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d);
      return d;
    };
    const UPV = new THREE.Vector3(0, 1, 0);

    /* ---------------- planter ---------------- */
    const potTex = track(makePotTexture());
    const potMat = track(
      new THREE.MeshStandardMaterial({ map: potTex, roughness: 0.55, side: THREE.DoubleSide })
    );
    const profile = new THREE.SplineCurve(
      [
        [0, 0],
        [0.058, 0],
        [0.066, 0.006],
        [0.07, 0.02],
        [0.08, 0.07],
        [0.092, 0.13],
        [0.1, 0.175],
        [0.104, 0.186],
        [0.1, 0.191],
        [0.095, 0.187],
        [0.094, 0.172],
      ].map(([x, y]) => new THREE.Vector2(x, y))
    );
    scene.add(new THREE.Mesh(track(new THREE.LatheGeometry(profile.getPoints(60), 72)), potMat));

    const SOIL_Y = 0.172;
    const soilTex = track(makeSoilTexture());
    const soil = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.095, 56)),
      track(new THREE.MeshStandardMaterial({ map: soilTex, roughness: 1 }))
    );
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = SOIL_Y;
    scene.add(soil);

    /* ---------------- knobby trunk ---------------- */
    const TOP = SOIL_Y + 0.29; // where the crown starts
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, SOIL_Y - 0.01, 0),
      new THREE.Vector3(0.004, SOIL_Y + 0.1, 0.003),
      new THREE.Vector3(-0.003, SOIL_Y + 0.2, -0.002),
      new THREE.Vector3(0.002, TOP + 0.08, 0),
    ]);
    const TSEG = 90;
    const TRAD = 12;
    const trunkGeo = track(new THREE.TubeGeometry(trunkCurve, TSEG, 0.0155, TRAD));
    {
      const pos = trunkGeo.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i <= TSEG; i++) {
        const s = i / TSEG;
        const center = trunkCurve.getPointAt(s);
        for (let j = 0; j <= TRAD; j++) {
          const idx = i * (TRAD + 1) + j;
          v.set(pos.getX(idx), pos.getY(idx), pos.getZ(idx)).sub(center);
          const a = (j / TRAD) * Math.PI * 2;
          const f =
            (1 - 0.26 * s) *
            (1 + 0.1 * Math.sin(s * 38 + 1) + 0.07 * Math.sin(s * 91) + 0.06 * Math.sin(a * 2 + s * 24));
          v.multiplyScalar(f).add(center);
          pos.setXYZ(idx, v.x, v.y, v.z);
        }
      }
      trunkGeo.computeVertexNormals();
    }
    const barkTex = track(makeBarkTexture());
    const barkMat = track(new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.85 }));
    scene.add(new THREE.Mesh(trunkGeo, barkMat));

    /* ---------------- inner branches (mostly hidden by the leaves) ---------------- */
    const woody = new THREE.Group();
    scene.add(woody);
    const BR = 14;
    for (let i = 0; i < BR; i++) {
      const phi = i * 2.39996;
      const a0 = 0.2 + (i / (BR - 1)) * 1.2;
      const a1 = a0 + 0.4;
      const L = 0.2;
      const R = new THREE.Vector3(Math.cos(phi), 0, Math.sin(phi));
      const start = new THREE.Vector3(0, TOP + rand() * 0.07, 0).addScaledVector(R, 0.006);
      const pts: THREE.Vector3[] = [];
      let r = 0;
      let y = 0;
      for (let k = 0; k <= 12; k++) {
        const s = k / 12;
        const p = start.clone().addScaledVector(R, r);
        p.y += y;
        pts.push(p);
        const alpha = a0 + (a1 - a0) * s;
        r += (Math.sin(alpha) * L) / 12;
        y += (Math.cos(alpha) * L) / 12;
      }
      const geo = track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0036, 5));
      woody.add(new THREE.Mesh(geo, barkMat));
    }

    /* ---------------- leaves ---------------- */
    const leafTex = track(makeLeafTexture());
    // plane with a fold down the midrib and a drooping tip
    const leafGeo = track(new THREE.PlaneGeometry(0.8, 1, 2, 8));
    leafGeo.translate(0, 0.5, 0);
    {
      const pos = leafGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const t = pos.getY(i);
        pos.setZ(i, Math.abs(x) * 0.32 - t * t * 0.16);
      }
      leafGeo.computeVertexNormals();
    }
    // unlit + not tone-mapped: leaves keep their exact green under any light or angle
    const leafMat = track(
      new THREE.MeshBasicMaterial({
        map: leafTex,
        alphaTest: 0.5,
        side: THREE.DoubleSide,
        toneMapped: false,
      })
    );
    const N_LEAVES = 780;
    const leaves = new THREE.InstancedMesh(leafGeo, leafMat, N_LEAVES);

    const twigGeo = track(new THREE.CylinderGeometry(0.0009, 0.0017, 1, 4, 1, true));
    twigGeo.translate(0, 0.5, 0);
    const twigs = new THREE.InstancedMesh(
      twigGeo,
      track(new THREE.MeshStandardMaterial({ color: "#6f6b3c", roughness: 0.8 })),
      N_LEAVES
    );

    const cDark = new THREE.Color("#1f5a27");
    const cMid = new THREE.Color("#3a8030");
    const cLime = new THREE.Color("#80ba38");
    const SHADE_DIR = new THREE.Vector3(0.35, 1, 0.6).normalize(); // fixed "painted" shading, not scene light
    const m4 = new THREE.Matrix4();
    const q4 = new THREE.Quaternion();
    const s3 = new THREE.Vector3();
    const col = new THREE.Color();

    // crown ellipsoid
    const CROWN_C = new THREE.Vector3(0, TOP + 0.17, 0);
    const A = 0.24; // horizontal radius of the leaf-base shell
    const B = 0.21; // vertical radius

    for (let i = 0; i < N_LEAVES; i++) {
      // even coverage: golden spiral from the top down to a bit below the equator
      const u = (i + 0.5) / N_LEAVES;
      const yd = 1 - u * 1.65;
      const rxy = Math.sqrt(Math.max(0, 1 - yd * yd));
      const th = i * 2.39996 + (rand() - 0.5) * 0.5;
      const dir = new THREE.Vector3(rxy * Math.cos(th), yd, rxy * Math.sin(th));
      dir.x += (rand() - 0.5) * 0.12;
      dir.y += (rand() - 0.5) * 0.12;
      dir.z += (rand() - 0.5) * 0.12;
      dir.normalize();

      const depth = Math.pow(rand(), 0.55); // 0 = inner layer, 1 = outer skin
      const rho = 0.5 + 0.5 * depth;
      const P = CROWN_C.clone().add(new THREE.Vector3(A * rho * dir.x, B * rho * dir.y, A * rho * dir.z));
      const Nrm = new THREE.Vector3(dir.x / A, dir.y / B, dir.z / A).normalize(); // outward surface normal

      // surface tangents: E runs around, Up runs toward the pole
      const E = new THREE.Vector3().crossVectors(UPV, Nrm);
      if (E.lengthSq() < 0.05) E.set(1, 0, 0);
      E.normalize();
      const TanUp = new THREE.Vector3().crossVectors(Nrm, E).normalize();

      // leaf points mostly down the dome, sometimes sideways/up; at the top it fans out randomly
      const useDown = Nrm.y < 0.8 && rand() < 0.82;
      const beta = useDown ? (rand() - 0.5) * 2.2 : rand() * Math.PI * 2;
      const Y = (useDown ? TanUp.clone().multiplyScalar(-Math.cos(beta)) : TanUp.clone().multiplyScalar(Math.cos(beta)))
        .addScaledVector(E, Math.sin(beta))
        .addScaledVector(Nrm, 0.2 + rand() * 0.22)
        .normalize();

      // the leaf face looks outward (so you see the veins), with a little random tilt
      const Zf = Nrm.clone().add(new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.5)).normalize();
      const Z = Zf.clone().addScaledVector(Y, -Zf.dot(Y)).normalize();
      const X = new THREE.Vector3().crossVectors(Y, Z).normalize();
      m4.makeBasis(X, Y, Z);
      q4.setFromRotationMatrix(m4);
      const size = 0.088 + rand() * 0.05;
      s3.set(size, size, size);
      m4.compose(P, q4, s3);
      leaves.setMatrixAt(i, m4);

      // colour: inner leaves darker, top/outer leaves get more lime; fixed shading by facing
      const limeChance = 0.05 + 0.14 * depth + 0.1 * Math.max(0, dir.y);
      const r = rand();
      col.copy(r < limeChance ? cLime : r < limeChance + 0.45 ? cMid : cDark);
      const facing = 0.72 + 0.38 * (0.5 + 0.5 * Z.dot(SHADE_DIR));
      col.multiplyScalar(facing * (0.55 + 0.45 * depth) * (0.92 + rand() * 0.16));
      leaves.setColorAt(i, col);

      // short stalk from inside the crown to the leaf base
      const Q = P.clone().addScaledVector(Nrm, -(0.03 + rand() * 0.04));
      const sd = P.clone().sub(Q);
      const len = sd.length();
      q4.setFromUnitVectors(UPV, sd.divideScalar(len));
      s3.set(1, len, 1);
      m4.compose(Q, q4, s3);
      twigs.setMatrixAt(i, m4);
    }
    leaves.instanceMatrix.needsUpdate = true;
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    twigs.instanceMatrix.needsUpdate = true;
    scene.add(twigs, leaves);

    /* ---------------- controls / loop ---------------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.46, 0);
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
      disposables.forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}