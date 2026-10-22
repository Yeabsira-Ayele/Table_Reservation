
import * as THREE from 'three';
import { ROOM } from '@/lib/threeLib/room';
import { makeBuilders } from '../builders';
import { type Materials, mat } from '../materials';
import { makeCanvas } from '../canvas';

/**
 * Builds the restaurant entrance:
 * - Double glass doors
 * - Metal frames and brass handles
 * - Door hinges
 * - OPEN sign
 * - Entrance mats
 */
export function buildEntrance(
  root: THREE.Object3D,
  M: Materials,
) {
  const { box, cyl } = makeBuilders(root);

  // ---------- Entrance configuration ----------
  const DOOR_X = 0;
  const DOOR_W = 3;
  const DOOR_Z = ROOM.maxZ;

  const DOOR_H = 2.6;

  // 0 = closed, approximately 0.6 = slightly open
  const DOOR_OPEN = 0;

  // ---------- Door header ----------
  box(
    DOOR_W + 0.1,
    0.12,
    0.2,
    M.metal,
    DOOR_X,
    DOOR_H + 0.06,
    DOOR_Z,
  );

  // ---------- Door threshold ----------
  box(
    DOOR_W,
    0.04,
    0.3,
    M.dark,
    DOOR_X,
    0.02,
    DOOR_Z,
  );

  // ---------- Transom glass above the doors ----------
  const trBottom = DOOR_H + 0.12;
  const trTop = 3.35;

  const transom = box(
    DOOR_W,
    trTop - trBottom,
    0.03,
    M.glass,
    DOOR_X,
    (trBottom + trTop) / 2,
    DOOR_Z,
  );

  transom.castShadow = false;

  // ---------- Individual door leaves ----------
  const LEAF_W = DOOR_W / 2 - 0.04;

  const makeLeaf = (dir: 1 | -1) => {
    const leaf = new THREE.Group();

    leaf.position.set(
      DOOR_X - dir * (DOOR_W / 2 - 0.02),
      0,
      DOOR_Z,
    );

    leaf.rotation.y = -dir * DOOR_OPEN;

    const cx = dir * (LEAF_W / 2);

    // Top metal rail
    box(
      LEAF_W,
      0.08,
      0.06,
      M.metal,
      cx,
      DOOR_H - 0.04,
      0,
      leaf,
    );

    // Brass kick plate
    box(
      LEAF_W,
      0.22,
      0.06,
      M.brass,
      cx,
      0.11,
      0,
      leaf,
    );

    // Hinge-side metal stile
    box(
      0.07,
      DOOR_H,
      0.06,
      M.metal,
      dir * 0.035,
      DOOR_H / 2,
      0,
      leaf,
    );

    // Handle-side metal stile
    box(
      0.07,
      DOOR_H,
      0.06,
      M.metal,
      dir * (LEAF_W - 0.035),
      DOOR_H / 2,
      0,
      leaf,
    );

    // Main glass panel
    const glass = box(
      LEAF_W - 0.14,
      DOOR_H - 0.3,
      0.02,
      M.glass,
      cx,
      (DOOR_H + 0.14) / 2,
      0,
      leaf,
    );

    glass.castShadow = false;

    // ---------- Brass pull handles ----------
    const hx = dir * (LEAF_W - 0.13);

    // Outside handle
    cyl(
      0.018,
      0.018,
      0.8,
      M.brass,
      hx,
      1.05,
      0.1,
      leaf,
      12,
    );

    // Inside handle
    cyl(
      0.018,
      0.018,
      0.8,
      M.brass,
      hx,
      1.05,
      -0.1,
      leaf,
      12,
    );

    // Handle mounting brackets
    for (const y of [0.75, 1.35]) {
      box(
        0.025,
        0.025,
        0.2,
        M.brass,
        hx,
        y,
        0,
        leaf,
      );
    }

    // ---------- Hinges ----------
    for (const y of [0.4, 1.3, 2.2]) {
      cyl(
        0.022,
        0.022,
        0.12,
        M.metal,
        0,
        y,
        0,
        leaf,
        10,
      );
    }

    root.add(leaf);
  };

  // Create left and right doors
  makeLeaf(1);
  makeLeaf(-1);

  // ---------- OPEN sign ----------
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

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.15),
      new THREE.MeshBasicMaterial({ map: tex }),
    );

    sign.position.set(
      DOOR_X - 0.75,
      1.55,
      DOOR_Z + 0.04,
    );

    root.add(sign);
  }

  // ---------- Entrance mats ----------
  const matMaterial = mat(0x5a3a2a, {
    roughness: 1,
  });

  // Outside mat
  box(
    1.8,
    0.04,
    1,
    matMaterial,
    DOOR_X,
    0.03,
    DOOR_Z + 0.9,
  );

  // Inside mat
  box(
    1.8,
    0.04,
    1,
    matMaterial,
    DOOR_X,
    0.03,
    DOOR_Z - 0.6,
  );
}
