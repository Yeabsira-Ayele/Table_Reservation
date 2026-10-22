import * as THREE from 'three';

/**
 * A friendly waitress / barista in a chef uniform (white double-breasted
 * coat, dark apron, toque). She
 *  - always turns her body and head toward the active camera,
 *  - smiles, blinks and breathes,
 *  - waves every few seconds with a "Welcome!" speech bubble
 *    (optionally says it out loud once the visitor has clicked the page).
 *
 * Self-driving: the animation runs from a tiny invisible sentinel mesh's
 * onBeforeRender, so no change to your render loop is needed.
 *
 * Units are metres-ish, origin = floor under her feet, she faces +z.
 */

export interface WaitressOptions {
  x?: number;
  y?: number;
  z?: number;
  scale?: number;
  /** chef hat (toque) */
  hat?: boolean;
  greeting?: string;
  subline?: string;
  /** speak the greeting (browsers only allow it after the first click/tap) */
  voice?: boolean;
  /** seconds between greetings */
  interval?: number;
}

const SERIF = '"Playfair Display", "Cormorant Garamond", Georgia, "Times New Roman", serif';

const HEAD = { a: 0.095, b: 0.11, c: 0.1 };

/** Place an object on the head ellipsoid surface, oriented along the surface normal. */
function onHead(obj: THREE.Object3D, x: number, y: number, lift = 0) {
  const z = HEAD.c * Math.sqrt(Math.max(0.02, 1 - (x / HEAD.a) ** 2 - (y / HEAD.b) ** 2));
  obj.position.set(x, y, z + lift);
  const n = new THREE.Vector3(x / HEAD.a ** 2, y / HEAD.b ** 2, z / HEAD.c ** 2).normalize();
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
}

function makeBubbleTexture(title: string, sub: string): THREE.CanvasTexture {
  const W = 512;
  const H = 230;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);

  const r = 34;
  const bx = 8;
  const by = 8;
  const bw = W - 16;
  const bh = 164;
  ctx.beginPath();
  ctx.moveTo(bx + r, by);
  ctx.lineTo(bx + bw - r, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
  ctx.lineTo(bx + bw, by + bh - r);
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
  ctx.lineTo(W / 2 + 22, by + bh);
  ctx.lineTo(W / 2, H - 10); // tail
  ctx.lineTo(W / 2 - 22, by + bh);
  ctx.lineTo(bx + r, by + bh);
  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
  ctx.lineTo(bx, by + r);
  ctx.quadraticCurveTo(bx, by, bx + r, by);
  ctx.closePath();
  ctx.fillStyle = 'rgba(24,18,13,0.94)';
  ctx.fill();
  const gold = ctx.createLinearGradient(0, 0, 0, H);
  gold.addColorStop(0, '#f8e6b0');
  gold.addColorStop(0.5, '#d9b26a');
  gold.addColorStop(1, '#a87c36');
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = gold;
  ctx.font = `600 76px ${SERIF}`;
  ctx.fillText(title, W / 2, 98);
  ctx.fillStyle = '#f0e2c4';
  ctx.font = `italic 400 30px ${SERIF}`;
  ctx.fillText(sub, W / 2, 148);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function buildWaitress(root: THREE.Object3D, opts: WaitressOptions = {}) {
  const {
    x = 0,
    y = 0,
    z = 0,
    scale = 1,
    hat = true,
    greeting = 'Welcome!',
    subline = 'to Apermum Coffee Bar',
    voice = false,
    interval = 8,
  } = opts;

  // ---------- materials ----------
  const std = (color: number, rough = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
  const coat = std(0xf6f3ec, 0.85, { emissive: 0x1c1a16, emissiveIntensity: 0.6 });
  const skin = std(0xe9b997, 0.55, { emissive: 0x2e1a10, emissiveIntensity: 0.5 });
  const hairM = std(0x2b1a12, 0.55);
  const pants = std(0x24252a, 0.7);
  const shoe = std(0x0d0d0e, 0.4, { metalness: 0.2 });
  const apron = std(0x3a2416, 0.7, { emissive: 0x100a06, emissiveIntensity: 0.6 });
  const brass = std(0xc9a15a, 0.3, { metalness: 0.65, emissive: 0x3d2c0f, emissiveIntensity: 0.7 });
  const button = std(0x111111, 0.3);
  const scarf = std(0x8a2b2b, 0.7);
  const lipM = std(0xc4575a, 0.4);
  const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xf8f8f6 });
  const iris = new THREE.MeshBasicMaterial({ color: 0x4a2a18 });
  const pupil = new THREE.MeshBasicMaterial({ color: 0x050505 });
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mouthIn = new THREE.MeshBasicMaterial({ color: 0x5a1a1a });
  const teethM = new THREE.MeshBasicMaterial({ color: 0xfffaf0 });
  const cheekM = new THREE.MeshBasicMaterial({ color: 0xf0907a, transparent: true, opacity: 0.35, depthWrite: false });

  // ---------- helpers ----------
  const sph = new THREE.SphereGeometry(1, 24, 16);
  const add = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    px: number,
    py: number,
    pz: number,
    sx = 1,
    sy = 1,
    sz = 1,
  ) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(px, py, pz);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
  };
  const ball = (parent: THREE.Object3D, m: THREE.Material, r: number, px: number, py: number, pz: number, sx = 1, sy = 1, sz = 1) =>
    add(parent, sph, m, px, py, pz, r * sx, r * sy, r * sz);
  const cylinder = (parent: THREE.Object3D, m: THREE.Material, rt: number, rb: number, h: number, px: number, py: number, pz: number, sz = 1) => {
    const mesh = add(parent, new THREE.CylinderGeometry(rt, rb, h, 24), m, px, py, pz);
    mesh.scale.z = sz;
    return mesh;
  };

  // ---------- rig ----------
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  root.add(g);

  const body = new THREE.Group(); // yaw toward the camera
  g.add(body);

  // legs + shoes
  for (const sx of [-0.075, 0.075]) {
    cylinder(body, pants, 0.06, 0.045, 0.78, sx, 0.4, 0);
    ball(body, shoe, 1, sx, 0.03, 0.03, 0.05, 0.03, 0.09);
  }
  ball(body, pants, 1, 0, 0.78, 0, 0.16, 0.1, 0.11);

  // torso (coat) + breathing
  const torso = cylinder(body, coat, 0.165, 0.15, 0.56, 0, 1.02, 0, 0.72);
  // double-breasted details
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.5, 0.004), std(0xb9b4a8, 0.9));
  seam.position.set(-0.06, 1.03, 0.118);
  body.add(seam);
  for (const bx of [-0.045, 0.045]) {
    for (const by of [1.2, 1.1, 1.0, 0.9]) {
      ball(body, button, 0.011, bx, by, 0.117);
    }
  }
  // brass name badge
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.02, 0.006), brass);
  badge.position.set(0.09, 1.17, 0.113);
  badge.rotation.z = 0.05;
  body.add(badge);

  // apron: front panel + waist band
  const apronFront = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.39, 0.02), apron);
  apronFront.position.set(0, 0.655, 0.122);
  body.add(apronFront);
  cylinder(body, apron, 0.158, 0.158, 0.035, 0, 0.85, 0, 0.76);
  const apronBrass = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.008, 0.006), brass);
  apronBrass.position.set(0, 0.835, 0.135);
  body.add(apronBrass);

  // neck, mandarin collar, neckerchief
  cylinder(body, skin, 0.04, 0.045, 0.1, 0, 1.35, 0);
  cylinder(body, coat, 0.062, 0.075, 0.05, 0, 1.31, 0);
  const scarfMesh = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.012, 8, 24), scarf);
  scarfMesh.rotation.x = Math.PI / 2;
  scarfMesh.position.set(0, 1.325, 0);
  body.add(scarfMesh);

  // arms
  const makeArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.2, 1.25, 0);
    body.add(shoulder);
    ball(shoulder, coat, 0.048, 0, 0, 0);
    cylinder(shoulder, coat, 0.042, 0.036, 0.28, 0, -0.14, 0);
    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    shoulder.add(elbow);
    ball(elbow, coat, 0.037, 0, 0, 0);
    cylinder(elbow, coat, 0.036, 0.032, 0.24, 0, -0.12, 0);
    cylinder(elbow, coat, 0.037, 0.037, 0.03, 0, -0.23, 0); // cuff
    ball(elbow, skin, 1, 0, -0.28, 0, 0.03, 0.042, 0.026); // hand
    return { shoulder, elbow };
  };
  const armR = makeArm(-1); // her right hand (waves)
  const armL = makeArm(1);

  // ---------- head ----------
  const head = new THREE.Group();
  head.position.set(0, 1.47, 0);
  body.add(head);

  add(head, sph, skin, 0, 0, 0, HEAD.a, HEAD.b, HEAD.c);
  ball(head, skin, 0.018, 0, -0.012, 0.099, 1, 1, 0.8); // nose
  for (const sx of [-1, 1]) ball(head, skin, 0.02, sx * 0.094, -0.005, -0.005, 0.6, 1, 0.8); // ears

  // hair: tilted cap, side locks, low bun
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), hairM);
  hairCap.scale.set(0.102, 0.118, 0.108);
  hairCap.position.set(0, 0, -0.012);
  hairCap.rotation.x = -0.3;
  head.add(hairCap);
  for (const sx of [-1, 1]) ball(head, hairM, 1, sx * 0.098, -0.03, -0.015, 0.024, 0.08, 0.05);
  ball(head, hairM, 0.05, 0, -0.03, -0.105);

  // eyes (blink via scale.y)
  const eyeGroups: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const holder = new THREE.Group();
    onHead(holder, sx * 0.038, 0.02, 0.001);
    head.add(holder);
    const eye = new THREE.Group();
    holder.add(eye);
    eyeGroups.push(eye);
    const w = new THREE.Mesh(new THREE.CircleGeometry(0.019, 20), eyeWhite);
    w.scale.y = 0.85;
    eye.add(w);
    const i = new THREE.Mesh(new THREE.CircleGeometry(0.0105, 20), iris);
    i.position.z = 0.0008;
    eye.add(i);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.0055, 16), pupil);
    p.position.z = 0.0016;
    eye.add(p);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.003, 12), glint);
    gl.position.set(0.0045, 0.0045, 0.0024);
    eye.add(gl);

    // eyebrow
    const bh = new THREE.Group();
    onHead(bh, sx * 0.04, 0.058, 0.002);
    head.add(bh);
    const brow = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0042, 6, 12, Math.PI * 0.7), hairM);
    brow.rotation.z = Math.PI * 0.15 + sx * -0.12;
    bh.add(brow);

    // rosy cheek
    const ch = new THREE.Group();
    onHead(ch, sx * 0.064, -0.022, 0.0015);
    head.add(ch);
    ch.add(new THREE.Mesh(new THREE.CircleGeometry(0.02, 16), cheekM));
  }

  // smile
  const mouthHolder = new THREE.Group();
  onHead(mouthHolder, 0, -0.046, 0.001);
  head.add(mouthHolder);
  const mouth = new THREE.Group();
  mouth.scale.set(1, 0.6, 1);
  mouthHolder.add(mouth);
  const inside = new THREE.Mesh(new THREE.CircleGeometry(0.031, 24, Math.PI, Math.PI), mouthIn);
  mouth.add(inside);
  const teeth = new THREE.Mesh(new THREE.CircleGeometry(0.029, 24, Math.PI, Math.PI), teethM);
  teeth.scale.y = 0.38;
  teeth.position.z = 0.0006;
  mouth.add(teeth);
  const lips = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0045, 8, 24, Math.PI), lipM);
  lips.rotation.z = Math.PI; // lower half = smile
  lips.position.z = 0.0012;
  mouth.add(lips);

  // chef hat (toque)
  if (hat) {
    cylinder(head, coat, 0.1, 0.1, 0.07, 0, 0.105, 0);
    ball(head, coat, 1, 0, 0.215, 0, 0.125, 0.1, 0.125);
    ball(head, coat, 1, 0.05, 0.255, 0.02, 0.07, 0.06, 0.07);
    ball(head, coat, 1, -0.05, 0.25, -0.02, 0.07, 0.06, 0.07);
    const bandTrim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.004, 6, 28), brass);
    bandTrim.rotation.x = Math.PI / 2;
    bandTrim.position.y = 0.075;
    head.add(bandTrim);
  }

  // ---------- speech bubble ----------
  const bubbleMat = new THREE.SpriteMaterial({
    map: makeBubbleTexture(greeting, subline),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const bubble = new THREE.Sprite(bubbleMat);
  bubble.position.set(0, hat ? 2.18 : 1.95, 0);
  bubble.scale.set(0.95, 0.427, 1);
  bubble.visible = false;
  g.add(bubble);

  // shadows
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.material instanceof THREE.MeshStandardMaterial) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });

  // ---------- animation (driven by a sentinel mesh, no render-loop changes) ----------
  let userInteracted = false;
  if (voice && typeof window !== 'undefined') {
    window.addEventListener('pointerdown', () => (userInteracted = true), { once: true });
    window.addEventListener('keydown', () => (userInteracted = true), { once: true });
  }
  const speak = () => {
    if (!voice || !userInteracted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(`${greeting.replace('!', '')} ${subline.replace('Coffee Bar', 'coffee bar')}`);
    u.rate = 1;
    u.pitch = 1.25;
    const v = window.speechSynthesis.getVoices().find((vo) => /en/i.test(vo.lang) && /female|samantha|zira|google uk english female/i.test(vo.name));
    if (v) u.voice = v;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const WAVE_LEN = 2.8;
  const camPos = new THREE.Vector3();
  let t0 = performance.now() / 1000 - interval + 1.0; // first wave ~1 s after load
  let last = performance.now() / 1000;
  let lastCycle = -1;
  let yaw = 0;
  let pitch = 0;

  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

  const sentinel = new THREE.Mesh(
    new THREE.BoxGeometry(0.01, 0.01, 0.01),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  sentinel.frustumCulled = false;
  g.add(sentinel);

  sentinel.onBeforeRender = (_renderer, _scene, camera) => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.1, now - last);
    last = now;
    const k = 1 - Math.exp(-8 * dt);

    // face the camera (body yaw + head pitch)
    camera.getWorldPosition(camPos);
    g.worldToLocal(camPos);
    yaw += wrap(Math.atan2(camPos.x, camPos.z) - yaw) * k;
    body.rotation.y = yaw;
    const horiz = Math.hypot(camPos.x, camPos.z);
    const targetPitch = THREE.MathUtils.clamp(Math.atan2(camPos.y - 1.47, horiz), -0.3, 0.3);
    pitch += (targetPitch - pitch) * k;
    head.rotation.x = -pitch * 0.8;

    // greeting cycle
    const elapsed = now - t0;
    const cycleIdx = Math.floor(elapsed / interval);
    const p = elapsed - cycleIdx * interval;
    if (cycleIdx !== lastCycle) {
      lastCycle = cycleIdx;
      speak();
    }
    const w = THREE.MathUtils.clamp(Math.min(p / 0.45, (WAVE_LEN - p) / 0.45, 1), 0, 1);

    // right arm waves, left arm rests
    armR.shoulder.rotation.z = THREE.MathUtils.lerp(-0.12, -2.55, w);
    armR.shoulder.rotation.x = -0.1 * (1 - w);
    armR.elbow.rotation.z = (-0.35 + Math.sin(now * 10) * 0.45) * w;
    armR.elbow.rotation.x = -0.25 * (1 - w);
    armL.shoulder.rotation.z = 0.12 + Math.sin(now * 1.3) * 0.01;
    armL.elbow.rotation.x = -0.55;

    // smile gets bigger while greeting, gentle head sway, breathing, blink
    mouth.scale.set(1 + 0.12 * w, 0.6 + 0.22 * w, 1);
    head.rotation.z = Math.sin(now * 0.9) * 0.02 + 0.05 * w;
    torso.scale.y = 1 + Math.sin(now * 1.8) * 0.006;
    const bp = now % 3.7;
    const blink = bp < 0.13 ? 1 - Math.sin((bp / 0.13) * Math.PI) * 0.9 : 1;
    eyeGroups.forEach((e) => (e.scale.y = blink));

    // bubble
    bubbleMat.opacity = w;
    bubble.visible = w > 0.01;
    bubble.scale.set(0.95 * (0.85 + 0.15 * w), 0.427 * (0.85 + 0.15 * w), 1);
  };

  return {
    group: g,
    /** trigger the wave + greeting right now */
    greet: () => {
      t0 = performance.now() / 1000;
    },
    dispose: () => {
      root.remove(g);
    },
  };
}