"use client";

// sofa-app/components/PumpkinChair.tsx
// Red boucle "pumpkin" armchair (ring of puffy lobes, tall at the back, low at the front) + matching flower ottoman.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Curly boucle fabric: used both as colour map and as bump map. */
function makeBoucleTexture() {
  const rand = mulberry32(9);
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8a2a1c";
  g.fillRect(0, 0, S, S);
  g.lineCap = "round";
  for (let i = 0; i < 16000; i++) {
    const x = rand() * S,
      y = rand() * S;
    const r = 1.5 + rand() * 3.5;
    const a = rand() * Math.PI * 2;
    const tone = rand();
    g.strokeStyle =
      tone < 0.45
        ? `rgba(${185 + rand() * 40},${68 + rand() * 30},${48 + rand() * 20},${0.25 + rand() * 0.3})`
        : tone < 0.8
        ? `rgba(${120 + rand() * 30},${32 + rand() * 14},${24 + rand() * 10},${0.3 + rand() * 0.3})`
        : `rgba(${50 + rand() * 20},8,6,${0.3 + rand() * 0.3})`;
    g.lineWidth = 1.5 + rand() * 2.2;
    g.beginPath();
    g.arc(x, y, r, a, a + Math.PI * (0.9 + rand() * 0.8));
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.set(4, 3);
  return t;
}

function makeRugTexture() {
  const rand = mulberry32(77);
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b48d58";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 3500; i++) {
    const x = rand() * S,
      y = rand() * S;
    g.strokeStyle = rand() > 0.5 ? "rgba(120,86,48,0.35)" : "rgba(220,185,130,0.35)";
    g.lineWidth = 1 + rand() * 2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rand() - 0.5) * 24, y + (rand() - 0.5) * 6);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(5, 5);
  return t;
}

const lobeGeo = new THREE.SphereGeometry(1, 40, 28);

/** Ring of puffy lobes. heightAt(theta) gives the lobe height; theta = 0 is +z (front), PI is the back. */
function lobeRing(opts: {
  R: number;
  n: number;
  halfW: number; // tangential half width
  halfD: number; // radial half depth
  heightAt: (theta: number) => number;
  lean: (theta: number) => number; // + leans outward at the top
  mat: THREE.Material;
}) {
  const g = new THREE.Group();
  for (let i = 0; i < opts.n; i++) {
    const theta = (i / opts.n) * Math.PI * 2;
    const h = opts.heightAt(theta);
    const pivot = new THREE.Group();
    pivot.rotation.y = theta; // local +z points outward
    const lobe = new THREE.Mesh(lobeGeo, opts.mat);
    lobe.scale.set(opts.halfW, h / 2, opts.halfD);
    lobe.position.set(0, h / 2 - 0.005, opts.R);
    lobe.rotation.x = opts.lean(theta);
    lobe.castShadow = lobe.receiveShadow = true;
    pivot.add(lobe);
    g.add(pivot);
  }
  return g;
}

function buildArmchair(mat: THREE.Material) {
  const g = new THREE.Group();
  const R = 0.48;

  // Tall at the back (theta = PI), low at the front (theta = 0)
  const back = (th: number) => (1 - Math.cos(th)) / 2; // 0 front .. 1 back
  g.add(
    lobeRing({
      R,
      n: 11,
      halfW: 0.15,
      halfD: 0.19,
      heightAt: (th) => 0.4 + 0.3 * Math.pow(back(th), 1.15),
      lean: (th) => 0.08 + 0.3 * back(th),
      mat,
    })
  );

  // Filler under the lobes so no gaps show near the floor
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.2, 48), mat);
  core.position.y = 0.1;
  core.castShadow = core.receiveShadow = true;
  g.add(core);

  // Seat cushion, sunk between the lobes
  const seat = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
  seat.scale.set(0.36, 0.11, 0.36);
  seat.position.y = 0.2;
  seat.castShadow = seat.receiveShadow = true;
  g.add(seat);
  return g;
}

function buildOttoman(mat: THREE.Material) {
  const g = new THREE.Group();
  const R = 0.27;
  g.add(
    lobeRing({
      R,
      n: 9,
      halfW: 0.11,
      halfD: 0.14,
      heightAt: () => 0.36,
      lean: () => -0.18,
      mat,
    })
  );
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.2, 40), mat);
  core.position.y = 0.1;
  core.castShadow = core.receiveShadow = true;
  g.add(core);
  // raised round pad in the middle (the "flower")
  const pad = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat);
  pad.scale.set(0.2, 0.12, 0.2);
  pad.position.y = 0.3;
  pad.castShadow = pad.receiveShadow = true;
  g.add(pad);
  return g;
}

export default function PumpkinChair() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#efe9e1");

    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.set(1.9, 1.6, 3.0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.6;
    const key = new THREE.DirectionalLight(0xfff1e0, 1.6);
    key.position.set(-2.5, 4, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 8;
    key.shadow.bias = -0.0004;
    Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
    scene.add(key);

    const tex = makeBoucleTexture();
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex,
      bumpMap: tex,
      bumpScale: 3,
      roughness: 1,
      sheen: 1,
      sheenColor: new THREE.Color("#e0705a"),
      sheenRoughness: 0.45,
    });

    const chair = buildArmchair(mat);
    chair.rotation.y = -0.65; // open side faces the ottoman / camera
    scene.add(chair);

    const ottoman = buildOttoman(mat);
    ottoman.position.set(-0.55, 0, 1.15);
    scene.add(ottoman);

    // jute rug + floor
    const rugTex = makeRugTexture();
    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.1, 0.012, 96),
      new THREE.MeshStandardMaterial({ map: rugTex, roughness: 1 })
    );
    rug.position.set(-0.2, -0.006, 0.4);
    rug.receiveShadow = true;
    scene.add(rug);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.18 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.012;
    ground.receiveShadow = true;
    scene.add(ground);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(-0.2, 0.3, 0.3);
    controls.enableDamping = true;
    controls.minDistance = 1.2;
    controls.maxDistance = 8;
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
        if (o instanceof THREE.Mesh && o.geometry !== lobeGeo) o.geometry.dispose();
      });
      mat.dispose();
      tex.dispose();
      rugTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
