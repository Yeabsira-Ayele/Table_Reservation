// components/kitchen/KitchenBar.ts
// PART 2 - THE OPEN KITCHEN BAR: fluted oak bar with dark stone top + warm underglow, place settings
// with wine glasses, bowl of limes, solid-back oak stools with olive seats and black footrests,
// grill + flambé pan, green-tiled cooking line, steel hood, chalkboard menu and the animated flame.
// Returns an update(t) function for the render loop.
import * as THREE from "three";
import { BAR_H, Ctx, ROOM, box, canvasTex, cyl, limb, rng } from "./shared";

/* ================================================================== */
/* wine glass: [radius, height] outer wall going up, inner wall coming back down */
/* ================================================================== */
const WG_OUTER: [number, number][] = [
  [0.0, 0.0],
  [0.6, 0.0],
  [0.64, 0.025],
  [0.62, 0.05],
  [0.5, 0.09],
  [0.28, 0.14],
  [0.12, 0.2],
  [0.075, 0.3],
  [0.058, 0.5],
  [0.055, 0.9],
  [0.065, 1.15],
  [0.12, 1.3],
  [0.3, 1.45],
  [0.58, 1.68],
  [0.88, 2.0],
  [1.04, 2.35],
  [1.08, 2.7],
  [1.02, 3.1],
  [0.94, 3.45],
  [0.9, 3.62],
];
const WG_INNER: [number, number][] = [
  [0.87, 3.62],
  [0.91, 3.45],
  [0.99, 3.1],
  [1.05, 2.7],
  [1.01, 2.35],
  [0.85, 2.0],
  [0.55, 1.72],
  [0.28, 1.55],
  [0.1, 1.5],
  [0.0, 1.48],
];
const WG_SCALE = 0.22 / 3.62; // profile is 3.62 tall -> 22 cm glass
function wineGlassGeometry() {
  const pts = [...WG_OUTER, ...WG_INNER].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 64);
  g.computeVertexNormals();
  return g;
}

/* ================================================================== */
/* solid crescent backrest: a curved slab, tallest in the middle,      */
/* tapering to the ends (like the reference stools)                    */
/* ================================================================== */
function crescentBack(R: number, thick: number, span: number, y0: number, hMid: number, hEnd: number, mat: THREE.Material) {
  const N = 56;
  const secs: THREE.Vector3[][] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 2 - 1;
    const th = t * span;
    const h = hEnd + (hMid - hEnd) * Math.cos((t * Math.PI) / 2);
    const ri = R - thick / 2,
      ro = R + thick / 2;
    const p = (r: number, y: number) => new THREE.Vector3(r * Math.sin(th), y, -r * Math.cos(th));
    secs.push([p(ri, y0), p(ro, y0), p(ro, y0 + h), p(ri, y0 + h)]);
  }
  const pos: number[] = [],
    idx: number[] = [];
  // four long faces (bottom, outer, top, inner) - separate vertices so edges stay crisp
  for (let s = 0; s < 4; s++) {
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const a = secs[i][s],
        b = secs[i][(s + 1) % 4];
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
    for (let i = 0; i < N; i++) {
      const a = base + i * 2,
        b = a + 1,
        c = a + 2,
        d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
  }
  // end caps
  for (const [sec, flip] of [
    [secs[0], true],
    [secs[N], false],
  ] as [THREE.Vector3[], boolean][]) {
    const base = pos.length / 3;
    sec.forEach((v) => pos.push(v.x, v.y, v.z));
    if (flip) idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    else idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}

/* ================================================================== */
/* bar stool (front = +z)                                              */
/* ================================================================== */
type StoolMats = { wood: THREE.Material; fabric: THREE.Material; metal: THREE.Material };

function buildStool(m: StoolMats) {
  const g = new THREE.Group();
  const SEAT = 0.76;
  const R = 0.245;
  const backY = SEAT + 0.09; // floating gap between seat and backrest
  const arcPt = (th: number, f: number, y: number) => new THREE.Vector3(R * f * Math.sin(th), y, -R * f * Math.cos(th));

  // round olive seat cushion with a soft rounded edge + oak ring underneath
  const p = new THREE.Path();
  p.moveTo(0, 0);
  p.lineTo(0.205, 0);
  p.quadraticCurveTo(0.225, 0, 0.225, 0.02);
  p.lineTo(0.225, 0.045);
  p.quadraticCurveTo(0.225, 0.065, 0.2, 0.066);
  p.quadraticCurveTo(0.1, 0.07, 0, 0.062); // slight dish in the middle
  const seat = new THREE.Mesh(new THREE.LatheGeometry(p.getPoints(10), 48), m.fabric);
  seat.position.y = SEAT - 0.072;
  seat.castShadow = true;
  g.add(seat);
  g.add(cyl(0.2, 0.2, 0.05, m.wood, 0, SEAT - 0.1, 0, 40));

  // four splayed, tapered oak legs; the rear pair run up into the backrest
  const leg = (sx: number, front: boolean) => {
    const F = new THREE.Vector3(sx * 0.31, 0, front ? 0.29 : -0.29);
    const T = front ? new THREE.Vector3(sx * 0.17, SEAT - 0.08, 0.15) : arcPt(sx * 0.72, 1.0, backY + 0.05);
    g.add(limb(F, T, 0.011, front ? 0.019 : 0.017, m.wood));
    return (y: number) => F.clone().lerp(T, y / T.y);
  };
  const FL = leg(-1, true),
    FR = leg(1, true),
    RL = leg(-1, false),
    RR = leg(1, false);

  // thin black metal footrest frame
  const fy = 0.27;
  for (const [a, b] of [
    [FL, FR],
    [RL, RR],
    [FL, RL],
    [FR, RR],
  ] as [(y: number) => THREE.Vector3, (y: number) => THREE.Vector3][])
    g.add(limb(a(fy), b(fy), 0.006, 0.006, m.metal));

  // solid crescent backrest
  g.add(crescentBack(R, 0.032, 1.0, backY, 0.2, 0.085, m.wood));
  return g;
}

/* ================================================================== */
/* the bar + kitchen                                                   */
/* ================================================================== */
export function buildKitchenBar({ scene, keep, mats }: Ctx) {
  const { Z0 } = ROOM;
  const {
    oakBar, oakDark, chairWood, stone, steel, steelDark, black, white, glassMat, wineGlassMat,
    leaf, green, glowMat, ledMat, placemat,
  } = mats;

  /* ---------- warm lights ---------- */
  const warm = (x: number, y: number, z: number, i: number, d: number) => {
    const l = new THREE.PointLight(0xffb867, i, d, 1.6);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  [-2.4, -0.8, 0.8, 2.4].forEach((x) => warm(x, 0.5, 1.1, 3.4, 3.2)); // bar underglow on the slats/floor
  warm(4.7, 0.5, -0.5, 3.2, 3.2); // L return, outer side
  warm(4.7, 0.5, -2.0, 3.2, 3.2);
  warm(-0.5, 2.9, 0.4, 5, 7); // over the bar
  warm(1.8, 2.0, -1.2, 5, 5); // kitchen
  const flameLight = warm(1.2, 1.4, -0.2, 8, 5);
  flameLight.color.set(0xff8a2a);

  /* ---------- bar body ---------- */
  scene.add(box(6.0, 1.0, 0.9, black, 0, 0.5, 0));
  scene.add(box(6.3, 0.06, 1.2, stone, 0, BAR_H, 0.05)); // dark granite top with overhang
  scene.add(box(6.0, 0.012, 0.03, ledMat, 0, 0.995, 0.5, false));
  scene.add(box(0.03, 0.012, 3.2, ledMat, 4.05, 0.995, -1.1, false));

  // the main run continues to x = 4, then the L turns back and wraps around the open kitchen
  scene.add(box(1.0, 1.0, 0.9, black, 3.5, 0.5, 0)); // main run extension core
  scene.add(box(1.0, 0.06, 1.2, stone, 3.65, BAR_H, 0.05)); // main run extension top
  scene.add(box(0.9, 1.0, 2.25, black, 3.55, 0.5, -1.575)); // return core (runs back to the kitchen counter)
  scene.add(box(1.15, 0.06, 2.15, stone, 3.575, BAR_H, -1.625)); // return granite top

  // fluted oak slats on every visible face of the L: front run, right outer face, inner face, return end
  const dummy = new THREE.Object3D();
  const slatGeo = keep(new THREE.BoxGeometry(0.034, 0.98, 0.05)); // for faces running along x
  const endGeo = keep(new THREE.BoxGeometry(0.05, 0.98, 0.034)); // for faces running along z
  const slatRun = (geo: THREE.BufferGeometry, count: number, at: (i: number) => [number, number, number]) => {
    const im = new THREE.InstancedMesh(geo, oakBar, count);
    for (let i = 0; i < count; i++) {
      const [x, y, z] = at(i);
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.castShadow = im.receiveShadow = true;
    scene.add(im);
  };
  slatRun(slatGeo, 144, (i) => [-3.0 + 0.025 + i * 0.0484, 0.5, 0.47]); // main front, all the way to the corner
  slatRun(endGeo, 65, (i) => [4.02, 0.5, -2.68 + i * 0.0484]); // right outer face of the L
  slatRun(endGeo, 45, (i) => [3.08, 0.5, -2.66 + i * 0.0484]); // kitchen-side face of the return

  /* ---------- warm underglow: LED strips at the base + glow on the slats + pools on the floor ---------- */
  scene.add(box(7.0, 0.018, 0.02, ledMat, 0.5, 0.02, 0.503, false)); // main front
  scene.add(box(0.02, 0.018, 3.2, ledMat, 4.053, 0.02, -1.1, false)); // right outer face
  scene.add(box(0.02, 0.018, 2.25, ledMat, 3.097, 0.02, -1.575, false)); // kitchen side

  const glowMatAdd = (tex: THREE.Texture) =>
    keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));

  // glow climbing the slats (bright at the bottom, fading up)
  const slatGlowTex = keep(
    canvasTex(8, 256, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "rgba(255,150,40,0)");
      gr.addColorStop(0.55, "rgba(255,150,40,0.12)");
      gr.addColorStop(1, "rgba(255,170,60,0.6)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 8, 256);
    })
  );
  const slatGlowMat = glowMatAdd(slatGlowTex);
  const slatGlowPlane = (w: number, x: number, z: number, rotY: number) => {
    const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, 0.8)), slatGlowMat);
    m.rotation.y = rotY;
    m.position.set(x, 0.41, z);
    scene.add(m);
  };
  slatGlowPlane(7.0, 0.5, 0.502, 0); // main front
  slatGlowPlane(3.2, 4.05, -1.1, Math.PI / 2); // right outer face
  slatGlowPlane(2.25, 3.095, -1.575, -Math.PI / 2); // kitchen side

  // warm pools on the polished floor (bright at the bar, fading away)
  const floorGlowTex = keep(
    canvasTex(8, 256, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "rgba(255,170,70,0.7)");
      gr.addColorStop(0.3, "rgba(255,150,50,0.28)");
      gr.addColorStop(1, "rgba(255,140,40,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 8, 256);
    })
  );
  const floorGlowMat = glowMatAdd(floorGlowTex);
  const floorPool = (w: number, d: number, x: number, z: number, rotZ: number) => {
    const geo = keep(new THREE.PlaneGeometry(w, d));
    geo.rotateZ(rotZ); // points the bright edge toward the bar
    const m = new THREE.Mesh(geo, floorGlowMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.004, z);
    scene.add(m);
  };
  floorPool(7.3, 1.3, 0.5, 1.15, 0); // in front of the main run
  floorPool(3.2, 1.3, 4.65, -1.1, Math.PI / 2); // outside the return (right)
  floorPool(2.25, 1.0, 2.6, -1.575, -Math.PI / 2); // inside the kitchen, along the return

  /* ---------- flat-top grill + plancha with the flambé pan ---------- */
  scene.add(box(1.5, 0.014, 0.55, steelDark, -1.5, BAR_H + 0.036, -0.2));
  for (let i = 0; i < 14; i++) scene.add(box(1.4, 0.012, 0.012, black, -1.5, BAR_H + 0.048, -0.42 + i * 0.033, false));
  scene.add(box(1.3, 0.014, 0.6, steel, 1.2, BAR_H + 0.036, -0.2));
  scene.add(cyl(0.15, 0.12, 0.045, steel, 1.2, BAR_H + 0.07, -0.2, 32));
  scene.add(cyl(0.135, 0.135, 0.004, black, 1.2, BAR_H + 0.093, -0.2, 32));
  scene.add(box(0.3, 0.015, 0.02, black, 1.2 + 0.28, BAR_H + 0.085, -0.2));

  /* ---------- place settings with wine glasses ---------- */
  const wgGeo = keep(wineGlassGeometry());
  const addGlass = (x: number, z: number) => {
    const wg = new THREE.Mesh(wgGeo, wineGlassMat);
    wg.scale.setScalar(WG_SCALE);
    wg.position.set(x, BAR_H + 0.03, z); // sits on the stone top
    scene.add(wg);
  };
  // main run (diners sit in front, facing -z)
  for (let i = 0; i < 7; i++) {
    const x = -2.2 + i * 0.9;
    scene.add(box(0.5, 0.004, 0.32, placemat, x, BAR_H + 0.032, 0.32, false));
    scene.add(cyl(0.12, 0.1, 0.018, white, x, BAR_H + 0.046, 0.32, 32));
    scene.add(box(0.2, 0.01, 0.13, white, x, BAR_H + 0.066, 0.31, false)); // folded napkin
    addGlass(x + 0.28, 0.2);
  }
  // L return (diners sit on the outer right side, facing -x)
  for (const z of [-0.3, -1.2, -2.1]) {
    scene.add(box(0.32, 0.004, 0.5, placemat, 3.83, BAR_H + 0.032, z, false));
    scene.add(cyl(0.12, 0.1, 0.018, white, 3.83, BAR_H + 0.046, z, 32));
    scene.add(box(0.13, 0.01, 0.2, white, 3.83, BAR_H + 0.066, z - 0.01, false));
    addGlass(3.7, z + 0.3);
  }

  /* ---------- black bowl of limes on the bar top ---------- */
  const bowlMat = keep(new THREE.MeshStandardMaterial({ color: "#19191b", roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide }));
  const bowlPts = [
    [0, 0],
    [0.05, 0],
    [0.09, 0.02],
    [0.14, 0.07],
    [0.16, 0.11],
    [0.152, 0.11],
    [0.13, 0.075],
    [0.08, 0.035],
    [0, 0.03],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const bowl = new THREE.Mesh(keep(new THREE.LatheGeometry(bowlPts, 40)), bowlMat);
  bowl.position.set(-0.1, BAR_H + 0.03, -0.1);
  bowl.castShadow = true;
  scene.add(bowl);
  const limeA = keep(new THREE.MeshStandardMaterial({ color: "#8fb23a", roughness: 0.45 }));
  const limeB = keep(new THREE.MeshStandardMaterial({ color: "#6f9a2a", roughness: 0.45 }));
  const limeGeo = keep(new THREE.SphereGeometry(0.036, 20, 14));
  const lime = (x: number, y: number, z: number, k: number) => {
    const l = new THREE.Mesh(limeGeo, k % 2 ? limeA : limeB);
    l.scale.set(1, 0.92, 1);
    l.position.set(-0.1 + x, BAR_H + 0.03 + y, -0.1 + z);
    l.castShadow = true;
    scene.add(l);
  };
  for (let i = 0; i < 5; i++) lime(Math.cos((i / 5) * Math.PI * 2) * 0.07, 0.07, Math.sin((i / 5) * Math.PI * 2) * 0.07, i);
  for (let i = 0; i < 3; i++) lime(Math.cos((i / 3) * Math.PI * 2 + 0.5) * 0.04, 0.115, Math.sin((i / 3) * Math.PI * 2 + 0.5) * 0.04, i + 1);
  lime(0, 0.15, 0, 0);

  /* ---------- condiments + herb pot at the right end ---------- */
  scene.add(cyl(0.05, 0.045, 0.1, black, 2.6, BAR_H + 0.08, 0.1));
  scene.add(cyl(0.045, 0.04, 0.1, black, 2.72, BAR_H + 0.08, 0.1));
  scene.add(cyl(0.04, 0.04, 0.14, white, 2.2, BAR_H + 0.1, 0.0));
  scene.add(cyl(0.12, 0.1, 0.16, black, 2.9, BAR_H + 0.11, 0.0));
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + (i % 3) * 0.015, 1), leaf);
    s.position.set(2.9 + Math.cos(i * 1.4) * 0.07, BAR_H + 0.25 + (i % 4) * 0.035, Math.sin(i * 1.4) * 0.07);
    s.castShadow = true;
    scene.add(s);
  }

  /* ---------- kitchen back wall: green tile, steel line, shelves ---------- */
  const tileTex = keep(
    canvasTex(
      512,
      512,
      (g) => {
        const r = rng(19);
        g.fillStyle = "#3d4a38";
        g.fillRect(0, 0, 512, 512);
        for (let x = 0; x < 16; x++)
          for (let y = 0; y < 4; y++) {
            const v = 0.85 + r() * 0.3;
            g.fillStyle = `rgb(${105 * v},${130 * v},${98 * v})`;
            g.fillRect(x * 32 + 1.5, y * 128 + 1.5, 29, 125);
            g.fillStyle = "rgba(255,255,255,0.12)";
            g.fillRect(x * 32 + 3, y * 128 + 3, 8, 120);
          }
      },
      [4.4, 1.9]
    )
  );
  const tilePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.4), keep(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.28 })));
  tilePlane.position.set(1.75, 1.65, Z0 + 0.01);
  tilePlane.receiveShadow = true;
  scene.add(tilePlane);

  // steel back counter + range with pots
  scene.add(box(3.4, 0.9, 0.7, steel, 1.65, 0.45, Z0 + 0.35));
  scene.add(box(3.46, 0.04, 0.74, steelDark, 1.65, 0.92, Z0 + 0.36));
  for (let i = 0; i < 4; i++) scene.add(box(0.012, 0.8, 0.012, steelDark, 0.45 + i * 0.85, 0.45, Z0 + 0.71, false));
  scene.add(box(0.9, 0.06, 0.62, black, 1.1, 0.97, Z0 + 0.36));
  for (const bx of [0.85, 1.35]) for (const bz of [-3.2, -2.95]) scene.add(cyl(0.07, 0.07, 0.012, steelDark, bx, 1.01, bz));
  scene.add(cyl(0.11, 0.11, 0.14, steel, 0.88, 1.08, -3.2));
  scene.add(cyl(0.1, 0.1, 0.1, steel, 1.35, 1.06, -2.96));
  scene.add(box(0.4, 0.07, 0.3, steelDark, 2.5, 0.99, -3.1)); // tray

  // steel shelves with bottles
  for (const [y, x] of [
    [1.5, 1.7],
    [1.95, 1.7],
  ] as [number, number][]) {
    scene.add(box(2.2, 0.025, 0.28, steel, x, y, Z0 + 0.15));
    for (let i = 0; i < 7; i++)
      scene.add(cyl(0.025, 0.03, 0.17 + (i % 3) * 0.04, i % 2 ? glassMat : black, x - 0.9 + i * 0.28, y + 0.1, Z0 + 0.15, 12));
  }
  scene.add(box(0.9, 0.9, 0.7, steel, -0.6, 0.45, Z0 + 0.35)); // reach-in fridge

  /* ---------- soffit, chalkboard, hood ---------- */
  scene.add(box(6.3, 1.25, 2.9, oakDark, 0.05, 2.97, -1.95)); // oak soffit over the kitchen

  const cb = keep(
    canvasTex(1536, 512, (g) => {
      const r = rng(33);
      g.fillStyle = "#25292c";
      g.fillRect(0, 0, 1536, 512);
      for (let i = 0; i < 4000; i++) {
        g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`;
        g.fillRect(r() * 1536, r() * 512, 2 + r() * 8, 1);
      }
      g.fillStyle = "#e9e6dc";
      g.strokeStyle = "#e9e6dc";
      g.font = "italic 64px 'Segoe Script','Bradley Hand',cursive";
      g.fillText("TODAY'S SPECIAL", 470, 120);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(470, 148);
      g.lineTo(1160, 148);
      g.stroke();
      g.font = "italic 48px 'Segoe Script','Bradley Hand',cursive";
      ["Grilled Salmon", "Truffle Risotto", "Seasonal Vegetables", "Homemade Pasta"].forEach((t, i) => {
        g.fillText("• " + t, 470, 230 + i * 70);
      });
      const sprig = (x: number, y: number, s: number) => {
        g.beginPath();
        g.moveTo(x, y + 200 * s);
        g.lineTo(x, y);
        g.stroke();
        for (let k = 0; k < 6; k++) {
          g.beginPath();
          g.ellipse(x - 22 * s, y + 30 * s + k * 28 * s, 18 * s, 8 * s, -0.6, 0, Math.PI * 2);
          g.ellipse(x + 22 * s, y + 20 * s + k * 28 * s, 18 * s, 8 * s, 0.6, 0, Math.PI * 2);
          g.stroke();
        }
      };
      sprig(140, 150, 1.2);
      sprig(1340, 100, 1.4);
    })
  );
  const board = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.1), keep(new THREE.MeshStandardMaterial({ map: cb, roughness: 0.9 })));
  board.position.set(-1.45, 2.95, -0.495);
  scene.add(board);
  const fr = (w: number, h: number, x: number, y: number) => scene.add(box(w, h, 0.07, oakBar, x, y, -0.515));
  fr(3.5, 0.1, -1.45, 3.53);
  fr(3.5, 0.1, -1.45, 2.37);
  fr(0.1, 1.2, -3.2, 2.95);
  fr(0.1, 1.2, 0.3, 2.95);

  // steel hood with louvered face
  scene.add(box(2.9, 0.35, 1.9, steel, 1.7, 2.12, -2.35));
  for (let i = 0; i < 11; i++) {
    const f = box(2.86, 0.02, 0.07, steelDark, 1.7, 1.97 + i * 0.016, -1.38 - i * 0.012, false);
    f.rotation.x = -0.65;
    scene.add(f);
  }

  // downlights over the bar / kitchen
  for (const x of [-2.6, -1.6, -0.6, 0.4]) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), glowMat);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, 2.34, -0.9);
    scene.add(m);
  }

  /* ---------- stools ---------- */
  const stoolMats: StoolMats = { wood: chairWood, fabric: green, metal: black };
  const placeStool = (x: number, z: number, rotY: number) => {
    const st = buildStool(stoolMats);
    st.position.set(x, 0, z);
    st.rotation.y = rotY;
    scene.add(st);
  };
  for (let i = 0; i < 7; i++) placeStool(-2.2 + i * 0.9, 1.15, Math.PI + (i % 2 ? 0.04 : -0.03)); // main run, facing the bar
  [-0.3, -1.2, -2.1].forEach((z, i) => placeStool(4.65, z, -Math.PI / 2 + (i % 2 ? 0.04 : -0.03))); // outside the L, facing -x

  /* ---------- animated flame ---------- */
  const flameTex = keep(
    canvasTex(128, 256, (g) => {
      const gr = g.createRadialGradient(64, 170, 4, 64, 150, 100);
      gr.addColorStop(0, "rgba(255,250,200,1)");
      gr.addColorStop(0.25, "rgba(255,190,50,0.95)");
      gr.addColorStop(0.6, "rgba(255,95,10,0.45)");
      gr.addColorStop(1, "rgba(255,60,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 256);
    })
  );
  const flames: THREE.Sprite[] = [];
  for (let i = 0; i < 9; i++) {
    const sm = keep(
      new THREE.SpriteMaterial({
        map: flameTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      })
    );
    const sp = new THREE.Sprite(sm);
    sp.position.set(1.2, BAR_H + 0.2, -0.2);
    flames.push(sp);
    scene.add(sp);
  }

  /** call once per frame with elapsed seconds */
  return {
    update(t: number) {
      flames.forEach((f, i) => {
        const ph = t * (5 + i * 0.7) + i * 1.9;
        const h = 0.34 + 0.12 * Math.sin(ph) + (i % 3) * 0.05;
        f.scale.set(0.2 + 0.05 * Math.sin(ph * 1.3 + i), h, 1);
        f.position.set(1.2 + Math.sin(ph * 0.8) * 0.045 * ((i % 4) - 1.5), BAR_H + 0.1 + h / 2, -0.2 + Math.cos(ph * 0.6) * 0.04);
        (f.material as THREE.SpriteMaterial).opacity = 0.65 + 0.3 * Math.sin(ph * 1.1 + 1);
      });
      flameLight.intensity = 7 + 2.5 * Math.sin(t * 17) + 1.5 * Math.sin(t * 7.3);
    },
  };
}