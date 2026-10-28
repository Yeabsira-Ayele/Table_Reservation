import * as THREE from 'three';
import { ROOM } from '@/lib/threeLib/room';
import { mat, tileTexture, type Materials } from '../materials';

/**
 * Builds the restaurant floor and surrounding ground.
 */
export function buildFloor(
  root: THREE.Object3D,
  _M: Materials,
) {
  // ---------- Restaurant floor ----------
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM.width, ROOM.depth),
    new THREE.MeshStandardMaterial({
      // Warm sand porcelain tiles (60 x 60 cm) with soft tan grout
      map: tileTexture(
        [201, 169, 126], // tile colour
        '#B5714A',       // grout lines
        4,               // 4 x 4 tiles per 2.4 m square -> 60 cm tiles
        [ROOM.width / 2.4, ROOM.depth / 2.4],
      ),
      roughness: 0.82,
      metalness: 0,
    }),
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.set(ROOM.cx, 0, ROOM.cz);
  floor.receiveShadow = true;
  floor.name = 'restaurant-floor'; // [SCENE] lets the engine swap the floor finish

  root.add(floor);

  // ---------- Surrounding ground ----------
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 120),
  new THREE.MeshBasicMaterial({ color: 0x000000 }),
);

  // ground.rotation.x = -Math.PI / 2;
  // ground.position.y = -0.05;
  // ground.receiveShadow = true;

  // root.add(ground);
}