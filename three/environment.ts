import * as THREE from 'three';
// [ROOM CHANGE 1] new import — room size comes from lib/room.ts
import { ROOM } from '@/lib/room';
import { makeBuilders } from './builders';
import { makeCanvas } from './canvas';
import { mat, tileTexture, type Materials } from './materials';

/** Builds the restaurant shell: floor, glass walls, entrance, bar and lighting. */
export function buildEnvironment(root: THREE.Object3D, M: Materials) {
  const { box, cyl } = makeBuilders(root);

  const pointLight = (color: number, intensity: number, distance: number, x: number, y: number, z: number) => {
    // Multiply by PI + decay 1 to match the look of the original (legacy) light model.
    const l = new THREE.PointLight(color, intensity * Math.PI, distance, 1);
    l.position.set(x, y, z);
    root.add(l);
  };

  // ---------- Floor & ground ----------
  // [ROOM CHANGE 2] floor size/tiles now use ROOM, and the floor is moved to the room centre
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.width, ROOM.depth),
    new THREE.MeshStandardMaterial({
      map: tileTexture([125, 125, 122], '#3c3c3c', 2, [ROOM.width / 2.4, ROOM.depth / 2.4]), // grey concrete floor
      roughness: 0.82,
      metalness: 0,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(ROOM.cx, 0, ROOM.cz);
  floor.receiveShadow = true;
  root.add(floor);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), mat(0xd8d8d5, { roughness: 1, metalness: 0 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  root.add(ground);

  // ---------- Glass walls ----------
  // Solid wall colour — same grey as the floor ([125,125,122] = 0x7d7d7a)
  const wallMat = mat(0x7d7d7a, { roughness: 0.9 });

  // [DOOR CHANGE 1] new 6th parameter `segments`: glass sections per wall. posts = segments + 1,
  // so the default 2 gives exactly THREE posts (both ends + the middle).
  const glassWall = (len: number, axis: 'x' | 'z', fixed: number, center = 0, solid = false, segments = 2) => {
    const g = new THREE.Group();
    const H = 3.4;
    const A = (w: number, h: number, d: number, m: THREE.Material, a: number, y: number) =>
      axis === 'z' ? box(d, h, w, m, fixed, y, a + center, g) : box(w, h, d, m, a + center, y, fixed, g);
    A(len, 0.3, 0.2, M.dark, 0, 0.15); // base rail
    A(len, 0.2, 0.2, M.metal, 0, H); // top rail
    if (!solid) {
      for (let i = 0; i <= segments; i++) A(0.12, H, 0.2, M.metal, -len / 2 + (i * len) / segments, H / 2);
    }
    const m = solid ? M.plaster : M.glass; // CHANGED: solid walls use the plaster material
    const t = solid ? 0.3 : 0.04; // CHANGED: solid walls are 0.3 thick (was 0.1) so they read as real walls
    // Push a thick wall OUTWARD (away from the room centre) so its inner face stays exactly where the old
    // thin wall was -> tables, bar and toilet do not move or overlap.
    const out = solid ? ((axis === 'z' ? fixed > ROOM.cx : fixed > ROOM.cz) ? 1 : -1) * ((t - 0.1) / 2) : 0;
    const pane =
      axis === 'z'
        ? box(t, H - 0.3, len, m, fixed + out, H / 2 + 0.1, center, g)
        : box(len, H - 0.3, t, m, center, H / 2 + 0.1, fixed + out, g);
    pane.castShadow = solid;
    root.add(g);
  };

  // [KITCHEN/TOILET CHANGE] The back wall is built from solid pieces with two doorways cut into it,
  // just to the right of the bar: an open passage to the kitchen. (The toilet is a separate room, below.)
  const BACK_Z = ROOM.minZ;
  const DOORWAY_H = 2.4; // height of both openings
  const K_X = 0.8; // kitchen opening: centre x
  const K_W = 1.6; // kitchen opening: width
  // Toilet room: small room INSIDE the restaurant, back corner, right of the kitchen opening
  const TOILET_X1 = ROOM.maxX - 0.05; // right edge: tucked against the right wall
  const TOILET_X0 = TOILET_X1 - 2.2; // left edge (2.2 m wide)
  const TOILET_Z = -5.2; // front wall (room is 1.8 m deep, back wall is at z = -7)
  const TOILET_DOOR_W = 0.9;
  // Which wall the door is in: 'bar' = left wall, door faces the bar / kitchen side;
  //                            'front' = front wall, door faces the dining area.
  const TOILET_DOOR_SIDE: 'bar' | 'front' = 'bar';

  const gaps = [{ x: K_X, w: K_W }]; // only the kitchen is cut into the back wall

  let cursor = ROOM.minX;
  for (const gp of gaps) {
    const from = gp.x - gp.w / 2;
    glassWall(from - cursor, 'x', BACK_Z, (cursor + from) / 2, true); // solid piece before the opening
    box(gp.w, 3.35 - DOORWAY_H, 0.3, M.plaster, gp.x, (3.35 + DOORWAY_H) / 2, BACK_Z - 0.1); // wall above the opening (matches 0.3 thick back wall)
    box(gp.w, 0.2, 0.2, M.metal, gp.x, 3.4, BACK_Z); // top rail continues over the opening
    // door frame
    box(0.08, DOORWAY_H, 0.14, M.metal, gp.x - gp.w / 2, DOORWAY_H / 2, BACK_Z);
    box(0.08, DOORWAY_H, 0.14, M.metal, gp.x + gp.w / 2, DOORWAY_H / 2, BACK_Z);
    box(gp.w + 0.08, 0.08, 0.14, M.metal, gp.x, DOORWAY_H + 0.04, BACK_Z);
    cursor = gp.x + gp.w / 2;
  }
  glassWall(ROOM.maxX - cursor, 'x', BACK_Z, (cursor + ROOM.maxX) / 2, true); // last solid piece

  // Sign plates. glassy = frosted-glass plate with dark text; otherwise a dark plate with gold border.
  const makeSign = (text: string, w: number, h: number, glassy = false) => {
    const px = 256;
    const py = Math.round((px * h) / w);
    const { canvas, ctx: s } = makeCanvas(px, py);
    s.fillStyle = glassy ? 'rgba(190, 225, 232, 0.55)' : '#16181b';
    s.fillRect(0, 0, px, py);
    s.strokeStyle = glassy ? 'rgba(255,255,255,0.9)' : '#b08d4a';
    s.lineWidth = 4;
    s.strokeRect(3, 3, px - 6, py - 6);
    s.fillStyle = glassy ? '#12333a' : '#f1e6d4';
    s.font = `bold ${Math.round(py * 0.5)}px Georgia, serif`;
    s.textAlign = 'center';
    s.textBaseline = 'middle';
    s.fillText(text, px / 2, py / 2 + 2);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: glassy }));
  };

  // ----- Kitchen: open passage, sign, and a small kitchen area behind the wall -----
  {
    const sign = makeSign('KITCHEN', 1.2, 0.3);
    sign.position.set(K_X, DOORWAY_H + 0.38, BACK_Z + 0.06);
    root.add(sign);

    const KD = 2.6; // depth of the kitchen area
    const KW = K_W + 1.2; // width of the kitchen area
    const z0 = BACK_Z - 0.05;
    const zc = z0 - KD / 2;
    const kitchenFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(KW, KD),
      new THREE.MeshStandardMaterial({ map: tileTexture([60, 62, 66], '#1d1f22', 4, [2, 2]), roughness: 0.5 }),
    );
    kitchenFloor.rotation.x = -Math.PI / 2;
    kitchenFloor.position.set(K_X, 0.01, zc);
    kitchenFloor.receiveShadow = true;
    root.add(kitchenFloor);
    box(0.1, 3.35, KD, wallMat, K_X - KW / 2, 1.68, zc); // left wall
    box(0.1, 3.35, KD, wallMat, K_X + KW / 2, 1.68, zc); // right wall
    box(KW, 3.35, 0.1, wallMat, K_X, 1.68, z0 - KD); // back wall
    const steelTop = mat(0xb8bcc0, { roughness: 0.35, metalness: 0.8 });
    box(KW - 0.3, 0.9, 0.6, steelTop, K_X, 0.45, z0 - KD + 0.4); // stainless prep counter
    box(KW - 0.3, 0.05, 0.66, M.chrome, K_X, 0.92, z0 - KD + 0.4);
    pointLight(0xffe2b8, 1.0, 6, K_X, 2.8, zc);
  }

  // ----- Toilet room: small, inside the restaurant, next to the kitchen opening -----
  {
    const x0 = TOILET_X0;
    const x1 = TOILET_X1;
    const zf = TOILET_Z; // front wall
    const zb = BACK_Z + 0.05; // inner face of the back wall
    const cxT = (x0 + x1) / 2;
    const zc = (zf + zb) / 2;
    const len = Math.abs(zf - zb); // room depth
    const wallH = 3.0;
    const t = 0.1;
    const DW = TOILET_DOOR_W;
    const doorOnBarSide = TOILET_DOOR_SIDE === 'bar';

    // floor
    const toiletFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(x1 - x0, len),
      new THREE.MeshStandardMaterial({ map: tileTexture([60, 62, 66], '#1d1f22', 4, [1, 1]), roughness: 0.5 }),
    );
    toiletFloor.rotation.x = -Math.PI / 2;
    toiletFloor.position.set(cxT, 0.01, zc);
    toiletFloor.receiveShadow = true;
    root.add(toiletFloor);

    // right wall is always solid
    box(t, wallH, len, wallMat, x1, wallH / 2, zc);

    // left wall (x0): solid, or with the door opening when the door faces the bar
    if (doorOnBarSide) {
      const piece = Math.abs(len - DW) / 2;
      box(t, wallH, piece, wallMat, x0, wallH / 2, zb + piece / 2); // piece next to the back wall
      box(t, wallH, piece, wallMat, x0, wallH / 2, zf - piece / 2); // piece next to the front wall
      box(t, wallH - DOORWAY_H, DW, wallMat, x0, (wallH + DOORWAY_H) / 2, zc); // wall above the door
    } else {
      box(t, wallH, len, wallMat, x0, wallH / 2, zc);
    }

    // front wall (zf): solid, or with the door opening when the door faces the dining area
    if (!doorOnBarSide) {
      const leftLen = cxT - DW / 2 - x0;
      const rightLen = x1 - (cxT + DW / 2);
      box(leftLen, wallH, t, wallMat, x0 + leftLen / 2, wallH / 2, zf);
      box(rightLen, wallH, t, wallMat, x1 - rightLen / 2, wallH / 2, zf);
      box(DW, wallH - DOORWAY_H, t, wallMat, cxT, (wallH + DOORWAY_H) / 2, zf);
    } else {
      box(x1 - x0, wallH, t, wallMat, cxT, wallH / 2, zf);
    }

    // Door group: built facing +z in its own space, then placed on the chosen wall.
    const doorG = new THREE.Group();
    if (doorOnBarSide) {
      doorG.position.set(x0, 0, zc);
      doorG.rotation.y = -Math.PI / 2; // faces -x, toward the bar
    } else {
      doorG.position.set(cxT, 0, zf);
    }
    root.add(doorG);
    const D = makeBuilders(doorG);
    D.box(0.08, DOORWAY_H, 0.14, M.metal, -DW / 2, DOORWAY_H / 2, 0, doorG); // frame
    D.box(0.08, DOORWAY_H, 0.14, M.metal, DW / 2, DOORWAY_H / 2, 0, doorG);
    D.box(DW + 0.08, 0.08, 0.14, M.metal, 0, DOORWAY_H + 0.04, 0, doorG);
    D.box(DW - 0.04, DOORWAY_H - 0.02, 0.05, M.chairWood, 0, (DOORWAY_H - 0.02) / 2, 0, doorG); // door leaf
    D.cyl(0.018, 0.018, 0.25, M.brass, DW / 2 - 0.12, 1.0, 0.07, doorG, 12); // handle
    for (const y of [0.4, 1.2, 2.0]) D.cyl(0.02, 0.02, 0.1, M.metal, -DW / 2 + 0.03, y, 0, doorG, 10); // hinges

    // small frosted-glass "TOILET" plate on the door
    const plate = makeSign('TOILET', 0.62, 0.2, true);
    plate.position.set(0, 1.75, 0.04);
    doorG.add(plate);

    // fixtures: toilet against the back wall, small basin on the right wall
    cyl(0.18, 0.14, 0.4, M.ceramic, x1 - 0.55, 0.2, zb + 0.45, null, 20); // bowl
    box(0.42, 0.4, 0.18, M.ceramic, x1 - 0.55, 0.6, zb + 0.12); // cistern
    box(0.4, 0.1, 0.5, M.ceramic, x1 - 0.35, 0.85, zc + 0.3); // basin
    cyl(0.06, 0.06, 0.8, M.ceramic, x1 - 0.3, 0.4, zc + 0.3, null, 12); // pedestal
    pointLight(0xffe2b8, 0.6, 4, cxT, 2.6, zc);
  }

  glassWall(ROOM.depth, 'z', ROOM.minX, ROOM.cz); // left window — 3 posts
  glassWall(ROOM.depth, 'z', ROOM.maxX, ROOM.cz , true); // right wall — 3 posts

  // [DOOR CHANGE 2] Front wall is built as TWO glass pieces with a gap in the middle for the door.
  const DOOR_X = 0; // door centre
  const DOOR_W = 3; // door opening width
  const DOOR_Z = ROOM.maxZ;
  const leftEnd = DOOR_X - DOOR_W / 2;
  const rightStart = DOOR_X + DOOR_W / 2;
  glassWall(leftEnd - ROOM.minX, 'x', DOOR_Z, (ROOM.minX + leftEnd) / 2);
  glassWall(ROOM.maxX - rightStart, 'x', DOOR_Z, (rightStart + ROOM.maxX) / 2);

  // (the old "mid-wall mullions" were deleted — the middle post of each side wall replaces them)

  // ---------- Entrance: double glass door ----------
  // [DOOR CHANGE 3] real door: frame, transom glass, two leaves with handles, hinges, kick plates, sign
  const DOOR_H = 2.6; // door height (glass transom fills the space above)
  const DOOR_OPEN = 0; // opening angle in radians: 0 = closed, ~0.6 = slightly open

  box(DOOR_W + 0.1, 0.12, 0.2, M.metal, DOOR_X, DOOR_H + 0.06, DOOR_Z); // header
  box(DOOR_W, 0.04, 0.3, M.dark, DOOR_X, 0.02, DOOR_Z); // threshold
  const trBottom = DOOR_H + 0.12;
  const trTop = 3.35;
  box(DOOR_W, trTop - trBottom, 0.03, M.glass, DOOR_X, (trBottom + trTop) / 2, DOOR_Z).castShadow = false; // transom

  const LEAF_W = DOOR_W / 2 - 0.04;
  const makeLeaf = (dir: 1 | -1) => {
    // dir = +1: hinged on the left jamb, swings toward the centre; -1: mirror image on the right
    const leaf = new THREE.Group();
    leaf.position.set(DOOR_X - dir * (DOOR_W / 2 - 0.02), 0, DOOR_Z);
    leaf.rotation.y = -dir * DOOR_OPEN;
    const cx = dir * (LEAF_W / 2);

    box(LEAF_W, 0.08, 0.06, M.metal, cx, DOOR_H - 0.04, 0, leaf); // top rail
    box(LEAF_W, 0.22, 0.06, M.brass, cx, 0.11, 0, leaf); // brass kick plate
    box(0.07, DOOR_H, 0.06, M.metal, dir * 0.035, DOOR_H / 2, 0, leaf); // hinge-side stile
    box(0.07, DOOR_H, 0.06, M.metal, dir * (LEAF_W - 0.035), DOOR_H / 2, 0, leaf); // handle-side stile
    box(LEAF_W - 0.14, DOOR_H - 0.3, 0.02, M.glass, cx, (DOOR_H + 0.14) / 2, 0, leaf).castShadow = false; // glass

    // vertical brass pull handle (outside and inside) with standoffs
    const hx = dir * (LEAF_W - 0.13);
    cyl(0.018, 0.018, 0.8, M.brass, hx, 1.05, 0.1, leaf, 12);
    cyl(0.018, 0.018, 0.8, M.brass, hx, 1.05, -0.1, leaf, 12);
    for (const y of [0.75, 1.35]) box(0.025, 0.025, 0.2, M.brass, hx, y, 0, leaf);

    // hinges
    for (const y of [0.4, 1.3, 2.2]) cyl(0.022, 0.022, 0.12, M.metal, 0, y, 0, leaf, 10);
    root.add(leaf);
  };
  makeLeaf(1);
  makeLeaf(-1);

  // small "OPEN" plate on the left door glass (faces the street)
  {
    const { canvas, ctx: s } = makeCanvas(256, 96);
    s.fillStyle = '#16181b';
    s.fillRect(0, 0, 256, 96);
    s.strokeStyle = '#b08d4a';
    s.lineWidth = 4;
    s.strokeRect(4, 4, 248, 88);
    s.fillStyle = '#f1e6d4';
    s.font = 'bold 46px Georgia, serif';
    s.textAlign = 'center';
    s.textBaseline = 'middle';
    s.fillText('OPEN', 128, 50);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.15), new THREE.MeshBasicMaterial({ map: tex }));
    sign.position.set(DOOR_X - 0.75, 1.55, DOOR_Z + 0.04);
    root.add(sign);
  }

  // door mats outside and inside
  const matMaterial = mat(0x5a3a2a, { roughness: 1 });
  box(1.8, 0.04, 1, matMaterial, DOOR_X, 0.03, DOOR_Z + 0.9);
  box(1.8, 0.04, 1, matMaterial, DOOR_X, 0.03, DOOR_Z - 0.6);

  // [ROOM CHANGE 6] the whole Restroom section was deleted from here — nothing to add

  // ---------- Bar ----------
  // [BAR CHANGE] Everything in the bar lives in `barRoot`, so the whole bar moves with one number.
  // BAR_SHIFT < 0 moves it toward the left window, > 0 toward the right. (Original position = 0)
  const BAR_SHIFT = -1.5;
  const barRoot = new THREE.Group();
  barRoot.position.x = BAR_SHIFT;
  root.add(barRoot);
  {
    // inside this block, box / cyl / pointLight add to barRoot instead of the room
    const { box, cyl } = makeBuilders(barRoot);
    const pointLight = (color: number, intensity: number, distance: number, x: number, y: number, z: number) => {
      const l = new THREE.PointLight(color, intensity * Math.PI, distance, 1);
      l.position.set(x, y, z);
      barRoot.add(l);
    };
  box(8, 1.1, 1, M.wood, -4, 0.55, -5.6);
  for (let i = 0; i < 20; i++) box(0.36, 1.0, 0.045, M.wood, -7.78 + i * 0.4, 0.55, -5.075);
  box(8.3, 0.16, 1.3, M.black, -4, 1.18, -5.6);
  box(8.34, 0.035, 0.045, M.brass, -4, 1.105, -4.94);
  box(7.8, 0.035, 0.04, M.brass, -4, 0.12, -5.035);

  // Display shelves
  [1.6, 2.3].forEach((y) => {
    box(8, 0.075, 0.46, M.wood, -4, y, -6.68);
    box(8, 0.025, 0.035, M.brass, -4, y + 0.045, -6.43);
    for (let k = 0; k < 9; k++) box(0.045, 0.28, 0.045, M.metal, -7.65 + k * 0.91, y - 0.15, -6.49);
    box(7.7, 0.025, 0.08, M.shelfGlow, -4, y - 0.075, -6.48);
  });

  const bottle = (x: number, y: number, z: number, m: THREE.Material, h: number, label: boolean) => {
    const bodyR = 0.052 * (h / 0.28 > 0.8 ? 1 : 0.88);
    const bodyH = h * 0.68;
    cyl(bodyR, bodyR * 0.92, bodyH, m, x, y + bodyH / 2, z, null, 12);
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(bodyR * 0.42, bodyR, h * 0.16, 12), m);
    shoulder.position.set(x, y + bodyH + h * 0.08, z);
    shoulder.castShadow = true;
    barRoot.add(shoulder);
    cyl(bodyR * 0.34, bodyR * 0.38, h * 0.24, m, x, y + bodyH + h * 0.16 + h * 0.12, z, null, 10);
    cyl(bodyR * 0.36, bodyR * 0.36, h * 0.045, M.black, x, y + bodyH + h * 0.16 + h * 0.24 + h * 0.02, z, null, 10);
    if (label) {
      const lm = M.labels[Math.abs(Math.round(x * 10)) % M.labels.length];
      box(bodyR * 1.75, h * 0.27, 0.009, lm, x, y + bodyH * 0.52, z + bodyR * 0.91);
      box(bodyR * 0.9, 0.012, 0.012, M.brass, x, y + bodyH * 0.52, z + bodyR * 1.02);
    }
  };

  // Glasses & decanters on the counter
  for (let i = 0; i < 6; i++) {
    const x = -7.4 + i * 0.4;
    cyl(0.05, 0.045, 0.1, M.glass, x, 1.35, -5.4, null, 10);
    cyl(0.043, 0.04, 0.05, M.amber[1], x, 1.33, -5.4, null, 10);
  }
  [-5.3, -4.8].forEach((x) => {
    cyl(0.09, 0.12, 0.2, M.amber[0], x, 1.36, -5.5, null, 12);
    cyl(0.035, 0.04, 0.12, M.amber[0], x, 1.52, -5.5, null, 8);
  });

  // Beer taps
  box(1.4, 0.06, 0.3, M.black, -1.9, 1.29, -5.55);
  const tapColors = [0x9b5418, 0x24553a, 0xb08d4a, 0x222222];
  for (let i = 0; i < 4; i++) {
    const x = -2.35 + i * 0.3;
    cyl(0.035, 0.035, 0.34, M.chrome, x, 1.46, -5.58, null, 12);
    cyl(0.028, 0.035, 0.14, mat(tapColors[i], { roughness: 0.4, metalness: 0.25 }), x, 1.68, -5.58, null, 10);
    box(0.045, 0.025, 0.15, M.chrome, x, 1.58, -5.5);
    const lever = box(0.025, 0.16, 0.025, M.black, x, 1.78, -5.51);
    lever.rotation.z = -0.22;
  }
  [-2.35, -2.05].forEach((x) => {
    cyl(0.06, 0.05, 0.15, M.glass, x, 1.36, -5.4, null, 10);
    cyl(0.05, 0.045, 0.11, M.amber[3], x, 1.35, -5.4, null, 10);
  });

  // Under-counter beverage cooler
  box(1.8, 0.85, 0.5, M.black, -1.2, 0.43, -6.3);
  box(1.6, 0.7, 0.025, M.glass, -1.2, 0.45, -6.035);
  box(1.6, 0.035, 0.035, M.brass, -1.2, 0.82, -6.02);
  box(0.025, 0.58, 0.025, M.metal, -1.2, 0.45, -6.005);
  for (let i = 0; i < 5; i++) bottle(-1.78 + i * 0.29, 0.12, -6.25, M.beer[i % 2], 0.2 + (i % 2) * 0.035, false);

  // Bar stools
  for (let i = 0; i < 6; i++) {
    const x = -7.5 + i * 1.2;
    cyl(0.28, 0.28, 0.1, M.cream, x, 0.78, -4.6);
    cyl(0.04, 0.04, 0.7, M.black, x, 0.4, -4.6, null, 8);
    cyl(0.2, 0.2, 0.03, M.black, x, 0.02, -4.6, null, 16);
  }

  // Back panel + sign
  box(8.2, 1.7, 0.04, mat(0x2a1c14, { roughness: 0.8 }), -4, 2.2, -6.93);
  {
    const { canvas, ctx: q } = makeCanvas(512, 96);
    q.fillStyle = '#201811';
    q.fillRect(0, 0, 512, 96);
    q.strokeStyle = '#b08d4a';
    q.lineWidth = 3;
    q.strokeRect(5, 5, 502, 86);
    q.fillStyle = '#f1e6d4';
    q.font = '600 30px Georgia, serif';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.fillText('WHISKEY  •  BEER', 256, 48);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.46), new THREE.MeshBasicMaterial({ map: tex }));
    sign.position.set(-4, 3.12, -6.88);
    barRoot.add(sign);
  }

  // Bottles on shelves
  for (let i = 0; i < 13; i++) bottle(-7.7 + i * 0.34, 1.63, -6.7, M.amber[i % 4], 0.24 + (i % 3) * 0.05, true);
  for (let i = 0; i < 7; i++) bottle(-3.1 + i * 0.4, 1.63, -6.7, M.beer[i % 2], 0.2, i % 2 === 1);
  for (let i = 0; i < 12; i++) bottle(-7.7 + i * 0.34, 2.33, -6.7, M.amber[(i + 1) % 4], 0.22 + (i % 4) * 0.04, true);
  for (let i = 0; i < 6; i++) cyl(0.055, 0.045, 0.12, M.glass, -3.4 + i * 0.35, 2.39, -6.7, null, 10);
  [-1.2, -0.6].forEach((x, i) => {
    cyl(0.1, 0.13, 0.22, M.amber[i], x, 2.44, -6.7, null, 12);
    cyl(0.04, 0.04, 0.14, M.amber[i], x, 2.62, -6.7, null, 8);
  });

  // Bar lighting
  [-6, -2].forEach((x) => pointLight(0xffa640, 0.8, 4, x, 2.1, -6.2));
  for (let i = 0; i < 4; i++) {
    const x = -7 + i * 2.2;
    cyl(0.2, 0.3, 0.3, M.warm, x, 3, -5.4);
    pointLight(0xffb066, 0.7, 6, x, 2.7, -5.4);
  }
  }
}