"use client";

// sofa-app/components/YarrowBouquet.tsx
// Yarrow bouquet (magenta, red, pink, lilac, white) in a glass jar of water, with feathery leaves.
// Transparent background (the page colour shows through). Set SHOW_SHADOW = true for a soft contact shadow.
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

// colour palette sampled from the photo, with weights
const PALETTE: { c: string; w: number }[] = [
  { c: "#c92a98", w: 6 }, // magenta
  { c: "#d1203a", w: 5 }, // red
  { c: "#e0558f", w: 5 }, // pink
  { c: "#f0b6c9", w: 4 }, // pale pink
  { c: "#c7a3d9", w: 3 }, // lilac
  { c: "#f3efe8", w: 4 }, // white
  { c: "#a627b0", w: 3 }, // purple-magenta
  { c: "#ead9c4", w: 1 }, // cream
];
const TOTAL_W = PALETTE.reduce((s, p) => s + p.w, 0);
function pickColor(r: number) {
  let t = r * TOTAL_W;
  for (const p of PALETTE) {
    if ((t -= p.w) <= 0) return p.c;
  }
  return PALETTE[0].c;
}

/** Feathery yarrow leaf on a transparent canvas. */
function makeFrondTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const g = c.getContext("2d")!;
  const rnd = rng(5);
  g.lineCap = "round";
  const rachis = (y: number) => 64 + Math.sin(y * 0.02) * 4;
  g.strokeStyle = "#3f6a30";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(rachis(250), 252);
  for (let y = 250; y > 8; y -= 6) g.lineTo(rachis(y), y);
  g.stroke();
  for (let y = 240; y > 12; y -= 7) {
    const t = 1 - y / 256; // 0 base .. 1 tip
    const len = (1 - t * 0.8) * 52;
    for (const side of [-1, 1]) {
            const x0 = rachis(y);
      const ang = 0.5 + rnd() * 0.6;
      const y1 = y - Math.abs(Math.cos(ang)) * len * 0.45;
      g.strokeStyle = rnd() > 0.5 ? "#4f8038" : "#3b6a2c";
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x0 + side * len, y1);
      g.stroke();
      // tiny sub-leaflets
      for (let k = 1; k <= 4; k++) {
        const px = x0 + side * len * (k / 4.2),
          py = y + (y1 - y) * (k / 4.2);
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + side * 5, py - 8);
        g.moveTo(px, py);
        g.lineTo(px + side * 4, py + 7);
        g.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export default function YarrowBouquet() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene(); // no background -> transparent

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.05, 20);
    camera.position.set(0.25, 0.42, 1.15);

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
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(1.2, 2.2, 1.6);
    if (SHOW_SHADOW) {
      key.castShadow = true;
      key.shadow.radius = 8;
      Object.assign(key.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1 });
    }
    scene.add(key);

    const rand = rng(41);
    const disposables: { dispose: () => void }[] = [];

    /* ---------------- jar + water ---------------- */
    const JAR_H = 0.17,
      JAR_R = 0.075;
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#e8f3f0",
      transparent: true,
      opacity: 0.22,
      roughness: 0.04,
      metalness: 0,
      clearcoat: 1,
      envMapIntensity: 2.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const jp = new THREE.Path();
    jp.moveTo(0, 0);
    jp.lineTo(JAR_R - 0.008, 0);
    jp.quadraticCurveTo(JAR_R, 0, JAR_R, 0.01);
    jp.lineTo(JAR_R, JAR_H);
    jp.lineTo(JAR_R - 0.004, JAR_H);
    jp.lineTo(JAR_R - 0.004, 0.026);
    jp.lineTo(0, 0.026);
    const jar = new THREE.Mesh(new THREE.LatheGeometry(jp.getPoints(24), 64), glassMat);
    jar.renderOrder = 3;
    scene.add(jar);

    const waterMat = new THREE.MeshPhysicalMaterial({
      color: "#d6ecdd",
      transparent: true,
      opacity: 0.3,
      roughness: 0.05,
      depthWrite: false,
    });
    const water = new THREE.Mesh(new THREE.CylinderGeometry(JAR_R - 0.005, JAR_R - 0.005, 0.105, 48), waterMat);
    water.position.y = 0.026 + 0.0525;
    water.renderOrder = 2;
    scene.add(water);

    /* ---------------- bouquet dome ---------------- */
    const C = new THREE.Vector3(0, 0.215, 0); // dome centre
    const DOME_R = 0.215;
    const CAP = 1.32; // cap half-angle (radians)
    const HEADS = 36;
    const stemMat = new THREE.MeshStandardMaterial({ color: "#4a7a36", roughness: 0.7 });
    const stems = new THREE.Group();
    const leafAnchors: { p: THREE.Vector3; d: THREE.Vector3 }[] = [];

    const FLORET_PER_CLUSTER = 9;
    const CLUSTERS = 11;
    const floretCount = HEADS * CLUSTERS * FLORET_PER_CLUSTER;
    const floretGeo = new THREE.IcosahedronGeometry(1, 1);
    const floretMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 });
    const florets = new THREE.InstancedMesh(floretGeo, floretMat, floretCount);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const q = new THREE.Quaternion();
    const UP = new THREE.Vector3(0, 1, 0);
    let n = 0;

    for (let i = 0; i < HEADS; i++) {
      const u = (i + 0.5) / HEADS;
      const cosPhi = 1 - u * (1 - Math.cos(CAP));
      const phi = Math.acos(cosPhi);
      const theta = i * 2.39996 + (rand() - 0.5) * 0.4;
      const R = DOME_R + (rand() - 0.5) * 0.022;
      const normal = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), cosPhi, Math.sin(phi) * Math.sin(theta));
      const P = C.clone().addScaledVector(normal, R);
      const Rh = 0.056 + rand() * 0.02 - (phi / CAP) * 0.006;
      q.setFromUnitVectors(UP, normal);
      const baseHex = pickColor(rand());

      // stem: bottom of the jar -> mouth -> up to the head
      const bottom = new THREE.Vector3((rand() - 0.5) * 0.08, 0.03, (rand() - 0.5) * 0.08);
      const mouth = new THREE.Vector3(normal.x * 0.035 + (rand() - 0.5) * 0.02, JAR_H + 0.01, normal.z * 0.035 + (rand() - 0.5) * 0.02);
      const mid = mouth.clone().lerp(P.clone().addScaledVector(normal, -0.02), 0.5);
      const headBase = P.clone().addScaledVector(normal, -0.012);
      const curve = new THREE.CatmullRomCurve3([bottom, mouth, mid, headBase]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.0026, 6), stemMat);
      stems.add(tube);
      if (i % 2 === 0) leafAnchors.push({ p: curve.getPoint(0.4 + rand() * 0.15), d: normal.clone() });

      // florets in lumpy sub-clusters (flat-topped corymb)
      for (let k = 0; k < CLUSTERS; k++) {
        const rr = Rh * 0.82 * Math.sqrt((k + 0.5) / CLUSTERS);
        const a = k * 2.39996 + rand();
        const cy = 0.34 * Rh * (1 - Math.pow(rr / Rh, 2)) + 0.004;
        const cx = rr * Math.cos(a),
          cz = rr * Math.sin(a);
        const clusterL = (rand() - 0.5) * 0.12;
        for (let f = 0; f < FLORET_PER_CLUSTER; f++) {
          const ang = rand() * Math.PI * 2;
          const rad = Math.sqrt(rand()) * 0.0125;
          const lp = new THREE.Vector3(cx + Math.cos(ang) * rad, cy + rand() * 0.006 + (1 - rad / 0.0125) * 0.004, cz + Math.sin(ang) * rad);
          lp.applyQuaternion(q).add(P);
          dummy.position.copy(lp);
          const s = 0.0058 + rand() * 0.0022;
          dummy.scale.set(s, s * 0.85, s);
          dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3);
          dummy.updateMatrix();
          florets.setMatrixAt(n, dummy.matrix);
          col.set(baseHex).offsetHSL((rand() - 0.5) * 0.015, (rand() - 0.5) * 0.06, clusterL + (rand() - 0.5) * 0.08);
          florets.setColorAt(n, col);
          n++;
        }
      }
    }
    florets.count = n;
    florets.instanceMatrix.needsUpdate = true;
    if (florets.instanceColor) florets.instanceColor.needsUpdate = true;
    florets.castShadow = SHOW_SHADOW;
    scene.add(florets, stems);

    /* ---------------- feathery leaves ---------------- */
    const frondTex = makeFrondTexture();
    const frondMat = new THREE.MeshStandardMaterial({
      map: frondTex,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
      roughness: 0.75,
    });
    const frondGeo = new THREE.PlaneGeometry(0.1, 0.19);
    frondGeo.translate(0, 0.095, 0); // pivot at the base
    leafAnchors.forEach((l, i) => {
      const leaf = new THREE.Mesh(frondGeo, frondMat);
      leaf.position.copy(l.p);
      const yaw = Math.atan2(l.d.x, l.d.z) + (rand() - 0.5) * 0.6;
      leaf.rotation.order = "YXZ";
      leaf.rotation.set(0.5 + rand() * 0.7, yaw, (rand() - 0.5) * 0.4);
      leaf.scale.setScalar(0.85 + rand() * 0.5);
      scene.add(leaf);
      // a second, rotated copy so leaves look fuller
      if (i % 2 === 0) {
        const l2 = leaf.clone();
        l2.rotation.y += 1.5;
        scene.add(l2);
      }
    });

    /* ---------------- optional shadow catcher ---------------- */
    let ground: THREE.Mesh | null = null;
    if (SHOW_SHADOW) {
      ground = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShadowMaterial({ opacity: 0.18 }));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.22, 0);
    controls.enableDamping = true;
    controls.minDistance = 0.35;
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
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh && o.geometry !== frondGeo) o.geometry.dispose();
      });
      [glassMat, waterMat, stemMat, floretMat, floretGeo, frondMat, frondGeo, frondTex, ...disposables].forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
