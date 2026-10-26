"use client";

// app/components/BistroSet.tsx  ->  put it in sofa-app/components/BistroSet.tsx
// Dark ebonized round table (flared plank legs on a ring plinth) + two barrel chairs with leather seats.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* ---------- deterministic random ---------- */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- textures ---------- */
function makeEbonyTexture(repeatX: number, repeatY: number) {
  const rand = mulberry32(31);
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1d1814";
  g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 512;
    const phase = rand() * 6;
    const light = rand() > 0.45;
    g.strokeStyle = light
      ? `rgba(${80 + rand() * 40},${62 + rand() * 30},${45 + rand() * 20},${0.05 + rand() * 0.12})`
      : `rgba(0,0,0,${0.1 + rand() * 0.2})`;
    g.lineWidth = 0.4 + rand() * 1.4;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 1024; y += 64) {
      g.lineTo(x + Math.sin(y * 0.008 + phase) * 3 + (rand() - 0.5) * 1.2, y);
    }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.set(repeatX, repeatY);
  return t;
}

function makeLeatherTexture() {
  const rand = mulberry32(47);
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 5000; i++) {
    const v = 100 + rand() * 90;
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.beginPath();
    g.arc(rand() * S, rand() * S, 0.8 + rand() * 1.6, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
}

/* ---------- geometry helpers ---------- */
function shadow<T extends THREE.Mesh>(m: T) {
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Half ring (180°) opening toward +z, back at -z. Bottom at yb, height h. */
function halfRing(Ro: number, Ri: number, yb: number, h: number, mat: THREE.Material) {
  const b = 0.007;
  const s = new THREE.Shape();
  s.absarc(0, 0, Ro - b, 0, Math.PI, false);
  s.lineTo(-(Ri + b), 0);
  s.absarc(0, 0, Ri + b, Math.PI, 0, true);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: h - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments: 64,
  });
  geo.rotateX(-Math.PI / 2); // shape y -> -z (back), extrusion -> +y
  const m = shadow(new THREE.Mesh(geo, mat));
  m.position.y = yb + b;
  return m;
}

/** Full flat ring band. */
function fullRing(Ro: number, Ri: number, yb: number, h: number, mat: THREE.Material) {
  const b = 0.005;
  const s = new THREE.Shape();
  s.absarc(0, 0, Ro - b, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, Ri + b, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: h - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 96,
  });
  geo.rotateX(-Math.PI / 2);
  const m = shadow(new THREE.Mesh(geo, mat));
  m.position.y = yb + b;
  return m;
}

/* ---------- table ---------- */
function buildTable(ebony: THREE.Material) {
  const g = new THREE.Group();
  const TOP_Y = 0.74;

  // Thick round top with softly rounded edge
  const p = new THREE.Path();
  p.moveTo(0, 0.686);
  p.lineTo(0.466, 0.686);
  p.quadraticCurveTo(0.482, 0.686, 0.482, 0.702);
  p.lineTo(0.482, 0.722);
  p.quadraticCurveTo(0.482, 0.74, 0.464, 0.74);
  p.lineTo(0, 0.74);
  g.add(shadow(new THREE.Mesh(new THREE.LatheGeometry(p.getPoints(16), 128), ebony)));

  // Ring plinth (open in the middle, rounded profile)
  const ro = 0.275,
    ri = 0.15,
    ph = 0.1,
    rc = 0.016;
  const pp = new THREE.Path();
  pp.moveTo(ri + rc, 0.0);
  pp.lineTo(ro - rc, 0.0);
  pp.quadraticCurveTo(ro, 0, ro, rc);
  pp.lineTo(ro, ph - rc);
  pp.quadraticCurveTo(ro, ph, ro - rc, ph);
  pp.lineTo(ri + rc, ph);
  pp.quadraticCurveTo(ri, ph, ri, ph - rc);
  pp.lineTo(ri, rc);
  pp.quadraticCurveTo(ri, 0, ri + rc, 0);
  g.add(shadow(new THREE.Mesh(new THREE.LatheGeometry(pp.getPoints(10), 128), ebony)));

  // Four flared plank legs (tapered, wider at the top), leaning outward
  const B = { r: 0.175, y: ph - 0.005 };
  const T = { r: 0.335, y: 0.695 };
  const L = Math.hypot(T.r - B.r, T.y - B.y);
  const lean = Math.atan2(T.r - B.r, T.y - B.y);
  const wb = 0.1,
    wt = 0.135,
    thick = 0.05;
  const legShape = new THREE.Shape();
  legShape.moveTo(-wb / 2, 0);
  legShape.lineTo(wb / 2, 0);
  legShape.lineTo(wt / 2, L);
  legShape.lineTo(-wt / 2, L);
  legShape.closePath();
  const legGeo = new THREE.ExtrudeGeometry(legShape, {
    depth: thick - 0.01,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  legGeo.translate(0, 0, -(thick - 0.01) / 2);
  legGeo.rotateY(Math.PI / 2); // shape x -> tangent, extrusion -> radial

  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const pivot = new THREE.Group();
    pivot.rotation.y = -a; // local +x -> (cos a, 0, sin a)
    const leg = shadow(new THREE.Mesh(legGeo, ebony));
    leg.position.set(B.r, B.y, 0);
    leg.rotation.z = -lean;
    pivot.add(leg);
    g.add(pivot);
  }

  // Inner ring that ties the legs together
  g.add(fullRing(0.222, 0.178, 0.33, 0.055, ebony));

  void TOP_Y;
  return g;
}

/* ---------- chair (open front = +z, back = -z) ---------- */
function buildChair(ebony: THREE.Material, leather: THREE.Material, foot: THREE.Material) {
  const g = new THREE.Group();
  const Ro = 0.26,
    Ri = 0.212,
    Rm = (Ro + Ri) / 2;

  // top half-ring (arms + back)
  g.add(halfRing(Ro, Ri, 0.71, 0.085, ebony));
  // lower half-ring at the floor
  g.add(halfRing(Ro, Ri, 0.05, 0.07, ebony));

  // front posts (tall, flat) + rear post
  const postGeo = new RoundedBoxGeometry(0.048, 0.785, 0.072, 3, 0.006);
  for (const s of [-1, 1]) {
    const post = shadow(new THREE.Mesh(postGeo, ebony));
    post.position.set(s * Rm, 0.012 + 0.785 / 2, 0);
    g.add(post);
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.014, 20), foot);
    f.position.set(s * Rm, 0.007, 0);
    g.add(f);
  }
  const back = shadow(
    new THREE.Mesh(new RoundedBoxGeometry(0.044, 0.62, 0.044, 3, 0.006), ebony)
  );
  back.position.set(0, 0.1 + 0.31, -Rm);
  g.add(back);
  const backFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 20), foot);
  backFoot.position.set(0, 0.007, -Rm);
  g.add(backFoot);
  // short stub under the lower ring at the back
  const stub = shadow(new THREE.Mesh(new RoundedBoxGeometry(0.044, 0.05, 0.044, 3, 0.006), ebony));
  stub.position.set(0, 0.045, -Rm);
  g.add(stub);

  // dark seat base
  const base = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.034, 64), ebony));
  base.position.y = 0.375;
  g.add(base);

  // round leather cushion
  const p = new THREE.Path();
  p.moveTo(0, 0);
  p.lineTo(0.19, 0);
  p.quadraticCurveTo(0.208, 0, 0.208, 0.018);
  p.lineTo(0.208, 0.05);
  p.quadraticCurveTo(0.208, 0.07, 0.186, 0.071);
  p.quadraticCurveTo(0.1, 0.076, 0, 0.076);
  const cushion = shadow(new THREE.Mesh(new THREE.LatheGeometry(p.getPoints(14), 96), leather));
  cushion.position.y = 0.388;
  g.add(cushion);

  return g;
}

/* ---------- component ---------- */
export default function BistroSet() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f6f6f4");

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.set(0.3, 0.95, 2.3);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.7;
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(1.5, 3.5, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 });
    scene.add(key);

    const ebonyTex = makeEbonyTexture(2, 2);
    const leatherBump = makeLeatherTexture();
    const ebony = new THREE.MeshStandardMaterial({
      map: ebonyTex,
      roughness: 0.4,
      side: THREE.DoubleSide,
    });
    const leather = new THREE.MeshPhysicalMaterial({
      color: "#6e3b27",
      roughness: 0.42,
      bumpMap: leatherBump,
      bumpScale: 0.4,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
    });
    const foot = new THREE.MeshStandardMaterial({ color: "#222222", roughness: 0.7 });

    const set = new THREE.Group();
    set.add(buildTable(ebony));

    const left = buildChair(ebony, leather, foot);
    left.position.set(-0.76, 0, 0);
    left.rotation.y = Math.PI / 2;
    set.add(left);

    const right = buildChair(ebony, leather, foot);
    right.position.set(0.76, 0, 0);
    right.rotation.y = -Math.PI / 2;
    set.add(right);

    scene.add(set);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.2 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.4, 0);
    controls.enableDamping = true;
    controls.minDistance = 1.2;
    controls.maxDistance = 7;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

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
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      [ebony, leather, foot].forEach((m) => m.dispose());
      ebonyTex.dispose();
      leatherBump.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100vh" }} />;
}
