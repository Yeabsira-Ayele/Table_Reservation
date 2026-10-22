import * as THREE from 'three';
import { ROOM } from '@/lib/threeLib/room';
import { makeBuilders } from '../builders';
import { mat, type Materials } from '../materials';

/**
 * Builds the restaurant walls:
 * - Left glass wall
 * - Right solid wall
 * - Back wall with kitchen opening
 * - Front glass wall sections around the entrance
 */
export function buildWalls(
  root: THREE.Object3D,
  M: Materials,
) {
  const { box } = makeBuilders(root);

  // ---------- Wall materials ----------
  const wallMat = mat(0x7d7d7a, {
    roughness: 0.9,
  });

  // ---------- Glass and solid wall builder ----------
  const glassWall = (
    len: number,
    axis: 'x' | 'z',
    fixed: number,
    center = 0,
    solid = false,
    segments = 2,
  ) => {
    const g = new THREE.Group();
    const H = 3.4;

    const A = (
      w: number,
      h: number,
      d: number,
      m: THREE.Material,
      a: number,
      y: number,
    ) =>
      axis === 'z'
        ? box(d, h, w, m, fixed, y, a + center, g)
        : box(w, h, d, m, a + center, y, fixed, g);

    // Bottom rail
    A(len, 0.3, 0.2, M.dark, 0, 0.15);

    // Top rail
    A(len, 0.2, 0.2, M.metal, 0, H);

    // Vertical metal posts
    if (!solid) {
      for (let i = 0; i <= segments; i++) {
        A(
          0.12,
          H,
          0.2,
          M.metal,
          -len / 2 + (i * len) / segments,
          H / 2,
        );
      }
    }

    const material = solid ? M.plaster : M.glass;
    const thickness = solid ? 0.3 : 0.04;

    // Move thick solid walls outward to preserve their inner faces.
    const offset = solid
      ? (
          (axis === 'z'
            ? fixed > ROOM.cx
            : fixed > ROOM.cz)
            ? 1
            : -1
        ) * ((thickness - 0.1) / 2)
      : 0;

    const pane =
      axis === 'z'
        ? box(
            thickness,
            H - 0.3,
            len,
            material,
            fixed + offset,
            H / 2 + 0.1,
            center,
            g,
          )
        : box(
            len,
            H - 0.3,
            thickness,
            material,
            center,
            H / 2 + 0.1,
            fixed + offset,
            g,
          );

    pane.castShadow = solid;

    root.add(g);
  };

  // ---------- Back wall with kitchen opening ----------
  const BACK_Z = ROOM.minZ;

  const DOORWAY_H = 2.4;

  const K_X = 0.8;
  const K_W = 1.6;

  const gaps = [
    {
      x: K_X,
      w: K_W,
    },
  ];

  let cursor = ROOM.minX;

  for (const gp of gaps) {
    const from = gp.x - gp.w / 2;

    // Solid wall before the kitchen opening
    glassWall(
      from - cursor,
      'x',
      BACK_Z,
      (cursor + from) / 2,
      true,
    );

    // Wall above the kitchen opening
    box(
      gp.w,
      3.35 - DOORWAY_H,
      0.3,
      M.plaster,
      gp.x,
      (3.35 + DOORWAY_H) / 2,
      BACK_Z - 0.1,
    );

    // Metal rail above the opening
    box(
      gp.w,
      0.2,
      0.2,
      M.metal,
      gp.x,
      3.4,
      BACK_Z,
    );

    // Left door frame
    box(
      0.08,
      DOORWAY_H,
      0.14,
      M.brass,
      gp.x - gp.w / 2,
      DOORWAY_H / 2,
      BACK_Z,
    );

    // Right door frame
    box(
      0.08,
      DOORWAY_H,
      0.14,
      M.brass,
      gp.x + gp.w / 2,
      DOORWAY_H / 2,
      BACK_Z,
    );

    // Top door frame
    box(
      gp.w + 0.08,
      0.08,
      0.14,
      M.brass,
      gp.x,
      DOORWAY_H + 0.04,
      BACK_Z,
    );

    cursor = gp.x + gp.w / 2;
  }

  // Final solid section of the back wall
  glassWall(
    ROOM.maxX - cursor,
    'x',
    BACK_Z,
    (cursor + ROOM.maxX) / 2,
    true,
  );

  // ---------- Left wall: glass ----------
  glassWall(
    ROOM.depth,
    'z',
    ROOM.minX,
    ROOM.cz,
  );

  // ---------- Right wall: solid ----------
  glassWall(
    ROOM.depth,
    'z',
    ROOM.maxX,
    ROOM.cz,
    true,
  );

  // ---------- Front wall: glass sections ----------
  const DOOR_X = 0;
  const DOOR_W = 3;
  const DOOR_Z = ROOM.maxZ;

  const leftEnd = DOOR_X - DOOR_W / 2;
  const rightStart = DOOR_X + DOOR_W / 2;

  // Glass section to the left of the entrance
  glassWall(
    leftEnd - ROOM.minX,
    'x',
    DOOR_Z,
    (ROOM.minX + leftEnd) / 2,
  );

  // Glass section to the right of the entrance
  glassWall(
    ROOM.maxX - rightStart,
    'x',
    DOOR_Z,
    (rightStart + ROOM.maxX) / 2,
  );
}