"use client";

// sofa-app/components/VideoWall.tsx
// 2x2 video wall: four thin-bezel 55" panels, one blue desktop spread across all four,
// wall brackets, hanging cables, soft screen glow on the wall.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* ------------------------------------------------------------------ */
/* One 16:9 desktop image that is split across the four screens        */
/* ------------------------------------------------------------------ */
function makeDesktopCanvas() {
  const W = 2048,
    H = 1152;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;

  // deep blue base with a bright glow behind the "window"
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0a2f86");
  bg.addColorStop(1, "#0b4bd0");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * 0.62, H * 0.45, 20, W * 0.62, H * 0.45, W * 0.55);
  glow.addColorStop(0, "rgba(120,190,255,0.85)");
  glow.addColorStop(0.45, "rgba(40,120,240,0.35)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);

  // light rays
  g.save();
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 9; i++) {
    const a = -0.9 + i * 0.18;
    const grad = g.createLinearGradient(W * 0.62, H * 0.45, W * 0.62 + Math.cos(a) * W, H * 0.45 + Math.sin(a) * W);
    grad.addColorStop(0, "rgba(140,200,255,0.18)");
    grad.addColorStop(1, "rgba(140,200,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(W * 0.62, H * 0.45);
    g.lineTo(W * 0.62 + Math.cos(a - 0.05) * W, H * 0.45 + Math.sin(a - 0.05) * W);
    g.lineTo(W * 0.62 + Math.cos(a + 0.05) * W, H * 0.45 + Math.sin(a + 0.05) * W);
    g.closePath();
    g.fill();
  }
  g.restore();

  // the four-pane window shape
  const px = W * 0.5,
    py = H * 0.2,
    pw = W * 0.2,
    ph = H * 0.5,
    gap = 12;
  g.fillStyle = "rgba(170,225,255,0.92)";
  const pane = (x: number, y: number, w: number, h: number, sk: number) => {
    g.beginPath();
    g.moveTo(x, y + sk);
    g.lineTo(x + w, y);
    g.lineTo(x + w, y + h);
    g.lineTo(x, y + h - sk);
    g.closePath();
    g.fill();
  };
  pane(px, py, pw / 2 - gap / 2, ph / 2 - gap / 2, 20);
  pane(px + pw / 2 + gap / 2, py - 12, pw / 2 - gap / 2, ph / 2 - gap / 2, 20);
  pane(px, py + ph / 2 + gap / 2, pw / 2 - gap / 2, ph / 2 - gap / 2, 20);
  pane(px + pw / 2 + gap / 2, py + ph / 2 + gap / 2 - 12, pw / 2 - gap / 2, ph / 2 - gap / 2, 20);

  // desktop icons (left column)
  const iconNames = ["This PC", "Recycle Bin", "Network", "Docs"];
  iconNames.forEach((n, i) => {
    const x = 40,
      y = 40 + i * 110;
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.fillRect(x + 14, y, 36, 36);
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.font = "16px Segoe UI, Arial, sans-serif";
    g.textAlign = "center";
    g.fillText(n, x + 32, y + 62);
  });

  // a small open window in the middle-left, like a running app
  g.fillStyle = "rgba(240,244,250,0.95)";
  g.fillRect(W * 0.16, H * 0.62, 360, 170);
  g.fillStyle = "#2d6cdf";
  g.fillRect(W * 0.16, H * 0.62, 360, 26);
  g.fillStyle = "#c9d3e3";
  for (let i = 0; i < 5; i++) g.fillRect(W * 0.16 + 16, H * 0.62 + 44 + i * 24, 260 - i * 20, 10);

  // taskbar along the bottom of the lower two screens
  const tb = 64;
  g.fillStyle = "rgba(14,18,30,0.94)";
  g.fillRect(0, H - tb, W, tb);
  // start logo
  g.fillStyle = "#4aa3ff";
  const lx = 22,
    ly = H - tb + 18;
  g.fillRect(lx, ly, 13, 13);
  g.fillRect(lx + 16, ly, 13, 13);
  g.fillRect(lx, ly + 16, 13, 13);
  g.fillRect(lx + 16, ly + 16, 13, 13);
  // search box
  g.fillStyle = "rgba(255,255,255,0.14)";
  g.fillRect(70, H - tb + 10, 300, 44);
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.font = "20px Segoe UI, Arial, sans-serif";
  g.textAlign = "left";
  g.fillText("Type here to search", 86, H - tb + 40);
  // pinned icons
  ["#f5a623", "#4aa3ff", "#7ed957", "#e8e8e8", "#ff6b6b"].forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(410 + i * 60, H - tb + 14, 36, 36);
  });
  // clock
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.textAlign = "right";
  g.font = "20px Segoe UI, Arial, sans-serif";
  g.fillText("10:18 AM", W - 24, H - tb + 30);
  g.fillText("10/25/2026", W - 24, H - tb + 54);

  return c;
}

/* ------------------------------------------------------------------ */
export default function VideoWall() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#dcdcd8");

    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 60);
    camera.position.set(-3.4, 1.7, 3.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;

    const key = new THREE.DirectionalLight(0xffffff, 1.0);
    key.position.set(-2.5, 4, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 20 });
    scene.add(key);

    // soft blue spill from the screens onto the wall and floor
    const spill = new THREE.PointLight(0x3a7bff, 6, 6, 1.6);
    spill.position.set(0, 1.7, 1.0);
    scene.add(spill);

    /* ---- room ---- */
    const wallMat = new THREE.MeshStandardMaterial({ color: "#e8e8e4", roughness: 0.95 });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), wallMat);
    wall.position.set(0, 1.6, 0);
    wall.receiveShadow = true;
    scene.add(wall);

    const floorMat = new THREE.MeshStandardMaterial({ color: "#b9b6af", roughness: 0.8 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 4.9;
    floor.receiveShadow = true;
    scene.add(floor);

    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.1, 0.02),
      new THREE.MeshStandardMaterial({ color: "#f4f4f1", roughness: 0.7 })
    );
    skirt.position.set(0, 0.05, 0.01);
    skirt.receiveShadow = true;
    scene.add(skirt);

    /* ---- video wall ---- */
    const PW = 1.22,
      PH = 0.686,
      DEPTH = 0.05,
      STANDOFF = 0.065,
      BEZEL = 0.0035,
      CY = 1.55;

    const desktop = new THREE.CanvasTexture(makeDesktopCanvas());
    desktop.colorSpace = THREE.SRGBColorSpace;
    desktop.anisotropy = 8;

    const bodyMat = new THREE.MeshStandardMaterial({ color: "#0d0d0f", roughness: 0.45, metalness: 0.6 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.07,
      roughness: 0.03,
      metalness: 0,
      envMapIntensity: 1.6,
      depthWrite: false,
    });

    const textures: THREE.Texture[] = [desktop];
    const screens: THREE.MeshBasicMaterial[] = [];
    const panels = new THREE.Group();

    for (let col = 0; col < 2; col++) {
      for (let row = 0; row < 2; row++) {
        const tex = desktop.clone();
        tex.needsUpdate = true;
        tex.repeat.set(0.5, 0.5);
        tex.offset.set(col * 0.5, row === 1 ? 0 : 0.5); // row 1 = bottom screen
        textures.push(tex);

        const cx = (col === 0 ? -1 : 1) * (PW / 2 + 0.003);
        const cy = CY + (row === 0 ? 1 : -1) * (PH / 2 + 0.003);

        const body = new THREE.Mesh(new THREE.BoxGeometry(PW, PH, DEPTH), bodyMat);
        body.position.set(cx, cy, STANDOFF + DEPTH / 2);
        body.castShadow = true;
        body.receiveShadow = true;
        panels.add(body);

        const screenMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
        screens.push(screenMat);
        const screen = new THREE.Mesh(new THREE.PlaneGeometry(PW - BEZEL * 2, PH - BEZEL * 2), screenMat);
        screen.position.set(cx, cy, STANDOFF + DEPTH + 0.0006);
        panels.add(screen);

        const glass = new THREE.Mesh(new THREE.PlaneGeometry(PW - BEZEL * 2, PH - BEZEL * 2), glassMat);
        glass.position.set(cx, cy, STANDOFF + DEPTH + 0.0012);
        panels.add(glass);
      }
    }
    scene.add(panels);

    /* ---- brackets behind the panels ---- */
    const steel = new THREE.MeshStandardMaterial({ color: "#16161a", roughness: 0.5, metalness: 0.7 });
    const addBox = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), steel);
      m.position.set(x, y, z);
      m.castShadow = true;
      scene.add(m);
    };
    for (const dy of [-0.38, 0.38]) {
      addBox(2.3, 0.045, 0.014, 0, CY + dy, STANDOFF - 0.012); // horizontal rail
      for (const x of [-1.0, 0, 1.0]) addBox(0.04, 0.07, STANDOFF - 0.01, x, CY + dy, (STANDOFF - 0.01) / 2); // wall struts
    }
    // side brackets that stick out past the right edge, like in the photo
    for (const dy of [-0.38, 0.38]) {
      addBox(0.07, 0.05, 0.08, PW + 0.012 + 0.03, CY + dy, STANDOFF / 2 + 0.01);
    }

    /* ---- cables hanging down behind the bottom edge ---- */
    const cableMat = new THREE.MeshStandardMaterial({ color: "#0b0b0c", roughness: 0.6 });
    const cableDefs: [number, number][] = [
      [-0.55, 0.0],
      [-0.4, 0.12],
      [-0.25, -0.1],
    ];
    cableDefs.forEach(([x0, dx], i) => {
      const bottom = CY - PH - 0.01;
      const pts = [
        new THREE.Vector3(x0, bottom, STANDOFF - 0.01),
        new THREE.Vector3(x0 + dx * 0.3, bottom - 0.25, 0.05),
        new THREE.Vector3(x0 + dx, 0.55, 0.045),
        new THREE.Vector3(x0 + dx + 0.06, 0.2, 0.08),
        new THREE.Vector3(x0 + dx + 0.14 + i * 0.05, 0.02, 0.28 + i * 0.05),
        new THREE.Vector3(x0 + dx + 0.28 + i * 0.05, 0.012, 0.5 + i * 0.04),
      ];
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0045, 8), cableMat);
      tube.castShadow = true;
      scene.add(tube);
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.5, 0);
    controls.enableDamping = true;
    controls.minDistance = 1.5;
    controls.maxDistance = 9;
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
      [wallMat, floorMat, bodyMat, glassMat, steel, cableMat, ...screens].forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
