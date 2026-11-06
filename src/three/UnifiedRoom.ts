import * as THREE from 'three';
import type { Room } from '@/types/table';
import { deriveRoomWalls, floorBounds } from '@/lib/threeLib/room';
import { createOakFloor, OAK_TILE_M } from './floors/oak';
import { floorFinishColor } from './floors/finishes';
import { createPolishedFloor, POLISHED_TILE_M } from './floors/polished';
import { registerCachedTexture } from './textureCache';

const WALL_POST_SPACING = 2;
const ENTRANCE_WIDTH = 3;
const ENTRANCE_HEIGHT = 2.6;
const PLASTER_TILE_M = 2;
let plasterTexture: THREE.CanvasTexture | null = null;

function scaleUvs(geometry: THREE.BufferGeometry, uScale: number, vScale: number): void {
  const uv = geometry.getAttribute('uv');
  for (let index = 0; index < uv.count; index += 1) {
    uv.setXY(index, uv.getX(index) * uScale, uv.getY(index) * vScale);
  }
  uv.needsUpdate = true;
}

function wallColor(finish: string | null): THREE.Color {
  const fallback = '#dedbd4';
  if (!finish) return new THREE.Color(fallback);
  const value = finish.trim().toLocaleLowerCase();
  const colors: Record<string, string> = {
    white: '#f3f1eb',
    ivory: '#eee8d8',
    cream: '#e9dfc9',
    beige: '#d8ccb8',
    sand: '#cbb99b',
    gray: '#a5a5a1',
    grey: '#a5a5a1',
    charcoal: '#555657',
    black: '#292a2a',
    warm: '#ded3c1',
    'warm white': '#e9e3d8',
    plaster: fallback,
  };
  if (colors[value]) return new THREE.Color(colors[value]);
  if (/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(value) || /^0x[\da-f]{6}$/i.test(value)) {
    return new THREE.Color(value);
  }
  return new THREE.Color(fallback);
}

function makePlasterTexture(): THREE.CanvasTexture {
  if (plasterTexture) return plasterTexture;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the wall finish texture.');
  context.fillStyle = '#f4f1eb';
  context.fillRect(0, 0, canvas.width, canvas.height);
  let seed = 41;
  for (let index = 0; index < 2800; index += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const x = (seed / 0x100000000) * canvas.width;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const y = (seed / 0x100000000) * canvas.height;
    const shade = (seed & 15) + 116;
    context.fillStyle = `rgba(${shade},${shade - 4},${shade - 11},0.12)`;
    context.fillRect(x, y, 2, 2);
  }
  const texture = registerCachedTexture(new THREE.CanvasTexture(canvas));
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  plasterTexture = texture;
  return plasterTexture;
}

function addBox(
  parent: THREE.Group,
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  name?: string,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function buildGlassWall(
  walls: THREE.Group,
  side: 'south' | 'west',
  length: number,
  fixed: number,
  height: number,
  entrance = false,
): void {
  const alongX = side === 'south';
  const wallGroup = new THREE.Group();
  wallGroup.name = `room-wall-${side}`;
  const paneThickness = 0.04;
  const railDepth = 0.2;
  const postWidth = 0.12;
  const railMaterial = new THREE.MeshStandardMaterial({ color: '#303439', roughness: 0.42, metalness: 0.68 });
  const glassMaterial = new THREE.MeshStandardMaterial({
    color: '#b7d4dc',
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const brassMaterial = new THREE.MeshStandardMaterial({ color: '#b38b51', roughness: 0.28, metalness: 0.68 });
  const wallStart = -length / 2;
  const wallEnd = length / 2;
  const doorWidth = entrance ? Math.min(ENTRANCE_WIDTH, length * 0.6) : 0;
  const doorLeft = -doorWidth / 2;
  const doorRight = doorWidth / 2;

  const addSpan = (from: number, to: number) => {
    const spanLength = to - from;
    if (spanLength <= 0) return;
    const center = (from + to) / 2;
    const railCenter = fixed;
    const glassCenter = fixed + (alongX ? -0.08 : 0.08);
    const box = (w: number, h: number, d: number, material: THREE.Material, x: number, y: number, z: number, name: string) => {
      return addBox(wallGroup, w, h, d, material, x, y, z, name);
    };
    const lowerHeight = Math.min(0.3, height);
    if (alongX) {
      box(spanLength, lowerHeight, railDepth, railMaterial, center, lowerHeight / 2, railCenter, 'glass-wall-bottom-rail');
    } else {
      box(railDepth, lowerHeight, spanLength, railMaterial, railCenter, lowerHeight / 2, center, 'glass-wall-bottom-rail');
    }

    const upperHeight = Math.min(0.2, Math.max(0, height - lowerHeight));
    if (upperHeight > 0) {
      if (alongX) {
        box(spanLength, upperHeight, railDepth, railMaterial, center, height - upperHeight / 2, railCenter, 'glass-wall-top-rail');
      } else {
        box(railDepth, upperHeight, spanLength, railMaterial, railCenter, height - upperHeight / 2, center, 'glass-wall-top-rail');
      }
    }

    const paneBottom = lowerHeight;
    const paneTop = height - upperHeight;
    const panelHeight = Math.max(0, paneTop - paneBottom);
    if (panelHeight > 0) {
      if (alongX) {
        const pane = box(spanLength, panelHeight, paneThickness, glassMaterial, center, (paneTop + paneBottom) / 2, glassCenter, 'glass-wall-pane');
        pane.castShadow = false;
        pane.raycast = () => {};
      } else {
        const pane = box(paneThickness, panelHeight, spanLength, glassMaterial, glassCenter, (paneTop + paneBottom) / 2, center, 'glass-wall-pane');
        pane.castShadow = false;
        pane.raycast = () => {};
      }
    }
    const positions = [from];
    for (let position = from + WALL_POST_SPACING; position < to - 0.5; position += WALL_POST_SPACING) {
      positions.push(position);
    }
    if (to - positions[positions.length - 1] >= 0.5) positions.push(to);
    for (const position of positions) {
      if (alongX) {
        box(postWidth, height, railDepth, railMaterial, position, height / 2, railCenter, 'glass-wall-post');
      } else {
        box(railDepth, height, postWidth, railMaterial, railCenter, height / 2, position, 'glass-wall-post');
      }
    }
  };

  if (doorWidth > 0) {
    addSpan(wallStart, doorLeft);
    addSpan(doorRight, wallEnd);
    const doorHeight = Math.min(ENTRANCE_HEIGHT, height);
    const offset = alongX ? -0.03 : 0.08;
    const frameWidth = 0.08;
    if (alongX) {
      addBox(wallGroup, frameWidth, doorHeight, 0.14, brassMaterial, doorLeft, doorHeight / 2, fixed + offset, 'entrance-brass-frame');
      addBox(wallGroup, frameWidth, doorHeight, 0.14, brassMaterial, doorRight, doorHeight / 2, fixed + offset, 'entrance-brass-frame');
      addBox(wallGroup, doorWidth + frameWidth, frameWidth, 0.14, brassMaterial, 0, doorHeight - frameWidth / 2, fixed + offset, 'entrance-brass-header');
      addBox(wallGroup, doorWidth, 0.04, 0.3, railMaterial, 0, 0.02, fixed + offset, 'entrance-threshold');
      const transomBottom = doorHeight + frameWidth;
      if (height > transomBottom) {
        const transom = addBox(wallGroup, doorWidth, height - transomBottom, paneThickness, glassMaterial, 0, (height + transomBottom) / 2, fixed + (alongX ? -0.08 : 0.08), 'entrance-transom');
        transom.castShadow = false;
        transom.raycast = () => {};
      }
    }
  } else {
    addSpan(wallStart, wallEnd);
  }
  walls.add(wallGroup);
}

function buildSolidWall(
  walls: THREE.Group,
  side: 'north' | 'east',
  length: number,
  fixedX: number,
  fixedZ: number,
  height: number,
  thickness: number,
  finish: THREE.Color,
): void {
  const alongX = side === 'north';
  const group = new THREE.Group();
  group.name = `room-wall-${side}`;
  const railMaterial = new THREE.MeshStandardMaterial({ color: '#4b4d4d', roughness: 0.48, metalness: 0.42 });
  const plaster = new THREE.MeshStandardMaterial({
    color: finish,
    map: makePlasterTexture(),
    roughness: 0.9,
    metalness: 0,
  });
  const lowerHeight = Math.min(0.3, height);
  const upperHeight = Math.min(0.2, Math.max(0, height - lowerHeight));
  const middleHeight = Math.max(0, height - lowerHeight - upperHeight);
  const addWallBox = (w: number, h: number, d: number, mat: THREE.Material, y: number, name: string) => {
    const mesh = addBox(group, w, h, d, mat, fixedX, y, fixedZ, name);
    if (mat === plaster) scaleUvs(mesh.geometry, length / PLASTER_TILE_M, h / PLASTER_TILE_M);
  };
  const centerY = (lowerHeight + height - upperHeight) / 2;
  if (middleHeight > 0) {
    if (alongX) addWallBox(length, middleHeight, thickness, plaster, centerY, 'plaster-wall-panel');
    else addWallBox(thickness, middleHeight, length, plaster, centerY, 'plaster-wall-panel');
  }
  if (lowerHeight > 0) {
    if (alongX) addWallBox(length, lowerHeight, 0.2, railMaterial, lowerHeight / 2, 'solid-wall-bottom-rail');
    else addWallBox(0.2, lowerHeight, length, railMaterial, lowerHeight / 2, 'solid-wall-bottom-rail');
  }
  if (upperHeight > 0) {
    if (alongX) addWallBox(length, upperHeight, 0.2, railMaterial, height - upperHeight / 2, 'solid-wall-top-rail');
    else addWallBox(0.2, upperHeight, length, railMaterial, height - upperHeight / 2, 'solid-wall-top-rail');
  }
  group.traverse((object) => {
    if (object instanceof THREE.Mesh && object.material === plaster) object.castShadow = true;
  });
  walls.add(group);
}

export function buildRoom(room: Room, renderer?: THREE.WebGLRenderer): THREE.Group {
  const group = new THREE.Group();
  group.name = 'unified-room';

  const finish = room.floorFinish?.toLocaleLowerCase();
  const floorGeometry = new THREE.PlaneGeometry(room.floorWidth, room.floorDepth);
  if (finish === 'oak') scaleUvs(floorGeometry, room.floorWidth / OAK_TILE_M, room.floorDepth / OAK_TILE_M);
  if (finish === 'polished') scaleUvs(floorGeometry, room.floorWidth / POLISHED_TILE_M, room.floorDepth / POLISHED_TILE_M);
  const floorMaterial = finish === 'oak'
    ? createOakFloor(room.floorWidth, room.floorDepth).material
    : finish === 'polished'
      ? createPolishedFloor(renderer, room.floorWidth, room.floorDepth).material
      : new THREE.MeshStandardMaterial({
        color: floorFinishColor(room.floorFinish),
        roughness: 0.84,
        metalness: 0,
      });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'room-floor';
  group.add(floor);

  const walls = new THREE.Group();
  walls.name = 'room-walls';
  walls.visible = !room.wallsHidden;
  const { minX, maxZ } = floorBounds(room);
  const roomWalls = deriveRoomWalls(room);
  const north = roomWalls.find((wall) => wall.side === 'north')!;
  const east = roomWalls.find((wall) => wall.side === 'east')!;
  buildSolidWall(walls, 'north', north.length, north.x, north.z, room.wallHeight, room.wallThickness, wallColor(room.wallFinish));
  buildSolidWall(walls, 'east', east.length, east.x, east.z, room.wallHeight, room.wallThickness, wallColor(room.wallFinish));
  buildGlassWall(walls, 'west', room.floorDepth, minX - 0.1, room.wallHeight);
  buildGlassWall(walls, 'south', room.floorWidth, maxZ + 0.1, room.wallHeight, true);
  const cornerMaterial = new THREE.MeshStandardMaterial({
    color: wallColor(room.wallFinish),
    roughness: 0.9,
    metalness: 0,
  });
  addBox(
    walls,
    room.wallThickness,
    room.wallHeight,
    room.wallThickness,
    cornerMaterial,
    minX - room.wallThickness / 2,
    room.wallHeight / 2,
    north.z,
    'wall-corner-column',
  );
  addBox(
    walls,
    room.wallThickness,
    room.wallHeight,
    room.wallThickness,
    cornerMaterial,
    east.x,
    room.wallHeight / 2,
    maxZ + room.wallThickness / 2,
    'wall-corner-column',
  );
  group.add(walls);
  return group;
}
