import * as THREE from 'three';
import { ROOM } from '@/lib/threeLib/room';
import { makeBuilders } from '../builders';
import { makeCanvas } from '../canvas';
import { mat, tileTexture, type Materials } from '../materials';

/**
 * Builds the restaurant kitchen area behind the back wall.
 */
export function buildKitchen(
  root: THREE.Object3D,
  M: Materials,
) {
  const { box } = makeBuilders(root);

  // ---------- Kitchen configuration ----------
  const BACK_Z = ROOM.minZ;

  const K_X = 0.8;
  const K_W = 1.6;
  const DOORWAY_H = 2.4;

  // ---------- Lighting helper ----------
  const pointLight = (
    color: number,
    intensity: number,
    distance: number,
    x: number,
    y: number,
    z: number,
  ) => {
    const light = new THREE.PointLight(
      color,
      intensity * Math.PI,
      distance,
      1,
    );

    light.position.set(x, y, z);
    root.add(light);
  };

  // ---------- KITCHEN sign ----------
  {
    const px = 256;
    const py = 64;

    const { canvas, ctx } = makeCanvas(px, py);

    ctx.fillStyle = '#16181b';
    ctx.fillRect(0, 0, px, py);

    ctx.strokeStyle = '#b08d4a';
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, px - 6, py - 6);

    ctx.fillStyle = '#f1e6d4';
    ctx.font = 'bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KITCHEN', px / 2, py / 2 + 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 0.3),
      new THREE.MeshBasicMaterial({ map: texture }),
    );

    sign.position.set(
      K_X,
      DOORWAY_H + 0.38,
      BACK_Z + 0.06,
    );

    root.add(sign);
  }

  // ---------- Kitchen dimensions ----------
  const KD = 2.6;
  const KW = K_W + 1.2;

  const z0 = BACK_Z - 0.05;
  const zc = z0 - KD / 2;

  // ---------- Kitchen floor ----------
  const kitchenFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(KW, KD),
    new THREE.MeshStandardMaterial({
      map: tileTexture(
        [60, 62, 66],
        '#1d1f22',
        4,
        [2, 2],
      ),
      roughness: 0.5,
    }),
  );

  kitchenFloor.rotation.x = -Math.PI / 2;
  kitchenFloor.position.set(K_X, 0.01, zc);
  kitchenFloor.receiveShadow = true;

  root.add(kitchenFloor);

  // ---------- Kitchen walls ----------
  // Same warm cream plaster as every other wall in the restaurant
  const wallMat = M.plaster;
  const charcoal = mat(0x2a2420, { roughness: 0.6 });
  const walnut = mat(0x5a3720, { roughness: 0.5, metalness: 0.05 });

  // Left wall
  box(
    0.1,
    3.35,
    KD,
    wallMat,
    K_X - KW / 2,
    1.68,
    zc,
  );

  // Right wall
  box(
    0.1,
    3.35,
    KD,
    wallMat,
    K_X + KW / 2,
    1.68,
    zc,
  );

  // Back wall
  box(
    KW,
    3.35,
    0.1,
    wallMat,
    K_X,
    1.68,
    z0 - KD,
  );

  // ---------- Kitchen finishes ----------
  const WH = 3.35; // wall height
  const WT = 0.1; // wall thickness
  const xL = K_X - KW / 2;
  const xR = K_X + KW / 2;
  const zB = z0 - KD;

  // Charcoal wall caps
  box(WT + 0.02, 0.04, KD + WT, charcoal, xL, WH + 0.02, zc);
  box(WT + 0.02, 0.04, KD + WT, charcoal, xR, WH + 0.02, zc);
  box(KW + WT, 0.04, WT + 0.02, charcoal, K_X, WH + 0.02, zB);

  // Walnut base panelling on the side walls (inside faces)
  box(0.03, 1.0, KD - WT, walnut, xL + WT / 2 + 0.015, 0.5, zc);
  box(0.03, 1.0, KD - WT, walnut, xR - WT / 2 - 0.015, 0.5, zc);
  box(0.035, 0.03, KD - WT, M.brass, xL + WT / 2 + 0.018, 1.015, zc); // brass cap rail
  box(0.035, 0.03, KD - WT, M.brass, xR - WT / 2 - 0.018, 1.015, zc);

  // White tile splashback behind the prep counter
  const tileMat = new THREE.MeshStandardMaterial({
    map: tileTexture([236, 233, 224], '#c4bdac', 8, [3, 1.5]),
    roughness: 0.25,
  });
  box(KW - WT * 2, 1.1, 0.02, tileMat, K_X, 1.5, zB + WT / 2 + 0.01);
  box(KW - WT * 2, 0.025, 0.03, M.brass, K_X, 2.065, zB + WT / 2 + 0.015); // brass trim

  // ---------- Stainless-steel preparation counter ----------
  const steelTop = mat(0xb8bcc0, {
    roughness: 0.35,
    metalness: 0.8,
  });

  // Counter body
  box(
    KW - 0.3,
    0.9,
    0.6,
    steelTop,
    K_X,
    0.45,
    z0 - KD + 0.4,
  );

  // Countertop
  box(
    KW - 0.3,
    0.05,
    0.66,
    M.chrome,
    K_X,
    0.92,
    z0 - KD + 0.4,
  );

  // ---------- Kitchen lighting ----------
  pointLight(
    0xffe2b8,
    1.0,
    6,
    K_X,
    2.8,
    zc,
  );
}