import * as THREE from 'three';
import { ROOM } from '@/lib/threeLib/room';
import { makeBuilders } from '../builders';
import { makeCanvas } from '../canvas';
import { mat, tileTexture, type Materials } from '../materials';

/**
 * Builds the restaurant restroom.
 */
export function buildToilet(
  root: THREE.Object3D,
  M: Materials,
) {
  const { box, cyl } = makeBuilders(root);

  // ---------- Restroom configuration ----------
  const BACK_Z = ROOM.minZ;

  const TOILET_X1 = ROOM.maxX - 0.05;
  const TOILET_X0 = TOILET_X1 - 2.2;
  const TOILET_Z = -5.2;

  const DOORWAY_H = 2.4;
  const TOILET_DOOR_W = 0.9;

  // 'bar' = door on the left wall
  // 'front' = door facing the dining area
  const TOILET_DOOR_SIDE: 'bar' | 'front' = 'bar';

  const x0 = TOILET_X0;
  const x1 = TOILET_X1;
  const zf = TOILET_Z;
  const zb = BACK_Z + 0.05;

  const cxT = (x0 + x1) / 2;
  const zc = (zf + zb) / 2;
  const len = Math.abs(zf - zb);

  const wallH = 3.0;
  const t = 0.1;
  const DW = TOILET_DOOR_W;

  const doorOnBarSide = TOILET_DOOR_SIDE === 'bar';

  // Same warm cream plaster as every other wall in the restaurant
  const wallMat = M.plaster;

  // ---------- Restroom floor ----------
  const toiletFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(x1 - x0, len),
    new THREE.MeshStandardMaterial({
      map: tileTexture(
        [60, 62, 66],
        '#1d1f22',
        4,
        [1, 1],
      ),
      roughness: 0.5,
    }),
  );

  toiletFloor.rotation.x = -Math.PI / 2;
  toiletFloor.position.set(cxT, 0.01, zc);
  toiletFloor.receiveShadow = true;

  root.add(toiletFloor);

  // ---------- Right wall ----------
  box(
    t,
    wallH,
    len,
    wallMat,
    x1,
    wallH / 2,
    zc,
  );

  // ---------- Left wall ----------
  if (doorOnBarSide) {
    const piece = Math.abs(len - DW) / 2;

    // Section beside the back wall
    box(
      t,
      wallH,
      piece,
      wallMat,
      x0,
      wallH / 2,
      zb + piece / 2,
    );

    // Section beside the front wall
    box(
      t,
      wallH,
      piece,
      wallMat,
      x0,
      wallH / 2,
      zf - piece / 2,
    );

    // Wall above the doorway
    box(
      t,
      wallH - DOORWAY_H,
      DW,
      wallMat,
      x0,
      (wallH + DOORWAY_H) / 2,
      zc,
    );
  } else {
    box(
      t,
      wallH,
      len,
      wallMat,
      x0,
      wallH / 2,
      zc,
    );
  }

  // ---------- Front wall ----------
  if (!doorOnBarSide) {
    const leftLen = cxT - DW / 2 - x0;
    const rightLen = x1 - (cxT + DW / 2);

    box(
      leftLen,
      wallH,
      t,
      wallMat,
      x0 + leftLen / 2,
      wallH / 2,
      zf,
    );

    box(
      rightLen,
      wallH,
      t,
      wallMat,
      x1 - rightLen / 2,
      wallH / 2,
      zf,
    );

    box(
      DW,
      wallH - DOORWAY_H,
      t,
      wallMat,
      cxT,
      (wallH + DOORWAY_H) / 2,
      zf,
    );
  } else {
    box(
      x1 - x0,
      wallH,
      t,
      wallMat,
      cxT,
      wallH / 2,
      zf,
    );
  }

  // ---------- Finishes: walnut reeded cladding outside, charcoal wall tops ----------
  const charcoal = mat(0x2a2420, { roughness: 0.6 });
  const walnutBack = mat(0x2a1a10, { roughness: 0.8 });
  const walnutDoor = mat(0x5a3720, { roughness: 0.5, metalness: 0.05 });
  const reedMat = mat(0xffffff, { roughness: 0.48, metalness: 0.05 });
  const reedTones = [0x6a4025, 0x5b3520, 0x744a2b, 0x4e2e1b];

  /**
   * Vertical reeded walnut strip on the OUTSIDE of a wall.
   * axis 'z': wall runs along z (left/right wall); axis 'x': wall runs along x (front wall).
   * `fixed` is the coordinate of the wall face the reeds sit on, `out` is +1/-1 (outward direction).
   */
  const reeded = (
    axis: 'x' | 'z',
    a0: number,
    a1: number,
    face: number,
    out: 1 | -1,
    y0: number,
    y1: number,
  ) => {
    const span = a1 - a0;
    if (span <= 0.02) return;
    const h = y1 - y0;
    const n = Math.max(1, Math.round(span / 0.1));
    const fixed = face + out * 0.045;

    // dark backing so gaps between reeds are not bright
    if (axis === 'z') box(0.02, h, span, walnutBack, face + out * 0.01, y0 + h / 2, (a0 + a1) / 2);
    else box(span, h, 0.02, walnutBack, (a0 + a1) / 2, y0 + h / 2, face + out * 0.01);

    const reeds = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.043, 0.043, h, 10), reedMat, n);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + 0.5) * span) / n;
      if (axis === 'z') dummy.position.set(fixed, y0 + h / 2, a);
      else dummy.position.set(a, y0 + h / 2, fixed);
      dummy.updateMatrix();
      reeds.setMatrixAt(i, dummy.matrix);
      col.setHex(reedTones[(i * 7 + (i >> 2)) % reedTones.length]);
      reeds.setColorAt(i, col);
    }
    reeds.instanceMatrix.needsUpdate = true;
    if (reeds.instanceColor) reeds.instanceColor.needsUpdate = true;
    reeds.castShadow = true;
    reeds.receiveShadow = true;
    root.add(reeds);
  };

  const clad = wallH - 0.05;

  // Left wall (faces the dining room)
  if (doorOnBarSide) {
    const piece = Math.abs(len - DW) / 2;
    reeded('z', zb, zb + piece, x0 - t / 2, -1, 0, clad);
    reeded('z', zf - piece, zf, x0 - t / 2, -1, 0, clad);
    reeded('z', zc - DW / 2, zc + DW / 2, x0 - t / 2, -1, DOORWAY_H, clad); // above the door
  } else {
    reeded('z', zb, zf, x0 - t / 2, -1, 0, clad);
  }

  // Front wall (faces the dining room)
  if (!doorOnBarSide) {
    reeded('x', x0, cxT - DW / 2, zf + t / 2, 1, 0, clad);
    reeded('x', cxT + DW / 2, x1, zf + t / 2, 1, 0, clad);
    reeded('x', cxT - DW / 2, cxT + DW / 2, zf + t / 2, 1, DOORWAY_H, clad);
  } else {
    reeded('x', x0 - t / 2, x1, zf + t / 2, 1, 0, clad);
  }

  // Charcoal wall caps (sharp outline in the top-down view)
  box(t + 0.02, 0.04, len + t, charcoal, x0, wallH + 0.02, zc);
  box(t + 0.02, 0.04, len + t, charcoal, x1, wallH + 0.02, zc);
  box(x1 - x0 + t, 0.04, t + 0.02, charcoal, cxT, wallH + 0.02, zf);

  // Brass strip along the top of the cladding
  box(0.03, 0.025, len, M.brass, x0 - t / 2 - 0.09, wallH - 0.04, zc);
  box(x1 - x0, 0.025, 0.03, M.brass, cxT, wallH - 0.04, zf + t / 2 + 0.09);

  // ---------- Restroom door ----------
  const doorG = new THREE.Group();

  if (doorOnBarSide) {
    doorG.position.set(x0, 0, zc);
    doorG.rotation.y = -Math.PI / 2;
  } else {
    doorG.position.set(cxT, 0, zf);
  }

  root.add(doorG);

  const D = makeBuilders(doorG);

  // Door frame: left and right
  D.box(
    0.08,
    DOORWAY_H,
    0.14,
    M.brass,
    -DW / 2,
    DOORWAY_H / 2,
    0,
    doorG,
  );

  D.box(
    0.08,
    DOORWAY_H,
    0.14,
    M.brass,
    DW / 2,
    DOORWAY_H / 2,
    0,
    doorG,
  );

  // Door frame: top
  D.box(
    DW + 0.08,
    0.08,
    0.14,
    M.brass,
    0,
    DOORWAY_H + 0.04,
    0,
    doorG,
  );

  // Door leaf
  D.box(
    DW - 0.04,
    DOORWAY_H - 0.02,
    0.05,
    walnutDoor,
    0,
    (DOORWAY_H - 0.02) / 2,
    0,
    doorG,
  );

  // Door handle
  D.cyl(
    0.018,
    0.018,
    0.25,
    M.brass,
    DW / 2 - 0.12,
    1.0,
    0.07,
    doorG,
    12,
  );

  // Hinges
  for (const y of [0.4, 1.2, 2.0]) {
    D.cyl(
      0.02,
      0.02,
      0.1,
      M.metal,
      -DW / 2 + 0.03,
      y,
      0,
      doorG,
      10,
    );
  }

  // ---------- TOILET sign ----------
  {
    const px = 256;
    const py = 82;

    const { canvas, ctx } = makeCanvas(px, py);

    ctx.fillStyle = '#17140f';
    ctx.fillRect(0, 0, px, py);

    ctx.strokeStyle = '#c9a15a';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, px - 6, py - 6);

    ctx.fillStyle = '#e9c987';
    ctx.font = 'bold 41px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TOILET', px / 2, py / 2 + 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.2),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
      }),
    );

    plate.position.set(0, 1.75, 0.04);
    doorG.add(plate);
  }

  // ---------- Toilet bowl ----------
  cyl(
    0.18,
    0.14,
    0.4,
    M.ceramic,
    x1 - 0.55,
    0.2,
    zb + 0.45,
    null,
    20,
  );

  // Cistern
  box(
    0.42,
    0.4,
    0.18,
    M.ceramic,
    x1 - 0.55,
    0.6,
    zb + 0.12,
  );

  // Wash basin
  box(
    0.4,
    0.1,
    0.5,
    M.ceramic,
    x1 - 0.35,
    0.85,
    zc + 0.3,
  );

  // Basin pedestal
  cyl(
    0.06,
    0.06,
    0.8,
    M.ceramic,
    x1 - 0.3,
    0.4,
    zc + 0.3,
    null,
    12,
  );

  // ---------- Restroom lighting ----------
  const light = new THREE.PointLight(
    0xffe2b8,
    0.6 * Math.PI,
    4,
    1,
  );

  light.position.set(cxT, 2.6, zc);
  root.add(light);
}