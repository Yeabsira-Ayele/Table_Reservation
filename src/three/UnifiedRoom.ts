import * as THREE from 'three';
import type { Room } from '@/types/table';
import { deriveRoomWalls } from '@/lib/threeLib/room';
import { floorFinishColor } from './floors/finishes';

function finishColor(finish: string | null, fallback: string): THREE.Color {
  if (!finish) return new THREE.Color(fallback);
  if (/^#[\da-f]{3,8}$/i.test(finish) || /^0x[\da-f]{6}$/i.test(finish)) return new THREE.Color(finish);
  let hash = 0;
  for (const character of finish) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return new THREE.Color().setHSL((Math.abs(hash) % 360) / 360, 0.18, 0.62);
}

export function buildRoom(room: Room): THREE.Group {
  const group = new THREE.Group();
  group.name = 'unified-room';

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(room.floorWidth, room.floorDepth),
    new THREE.MeshStandardMaterial({
      color: floorFinishColor(room.floorFinish),
      roughness: 0.84,
      metalness: 0,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'room-floor';
  group.add(floor);

  const walls = new THREE.Group();
  walls.name = 'room-walls';
  walls.visible = !room.wallsHidden;
  const material = new THREE.MeshStandardMaterial({
    color: finishColor(room.wallFinish, '#dedbd4'),
    roughness: 0.9,
  });
  for (const wall of deriveRoomWalls(room)) {
    const alongX = wall.side === 'north' || wall.side === 'south';
    const geometry = alongX
      ? new THREE.BoxGeometry(wall.length, wall.height, wall.thickness)
      : new THREE.BoxGeometry(wall.thickness, wall.height, wall.length);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(wall.x, wall.height / 2, wall.z);
    mesh.name = `room-wall-${wall.side}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    walls.add(mesh);
  }
  group.add(walls);
  return group;
}
