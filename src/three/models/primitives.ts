import * as THREE from 'three';
import { registerCachedTexture } from '../textureCache';

const geometryCache = new Map<string, THREE.BufferGeometry>();
const woodTextures = new Map<string, THREE.CanvasTexture>();

function sharedGeometry(key: string, create: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let geometry = geometryCache.get(key);
  if (!geometry) {
    geometry = create();
    geometry.userData.shared = true;
    geometry.dispose = () => {};
    geometryCache.set(key, geometry);
  }
  return geometry;
}

export const boxGeometry = () => sharedGeometry('box', () => new THREE.BoxGeometry(1, 1, 1));
export const cylinderGeometry = () => sharedGeometry('cylinder', () => new THREE.CylinderGeometry(1, 1, 1, 24));
export const coneGeometry = () => sharedGeometry('cone', () => new THREE.CylinderGeometry(0.35, 1, 1, 24));
export const sphereGeometry = () => sharedGeometry('sphere', () => new THREE.SphereGeometry(1, 20, 14));
export const torusGeometry = () => sharedGeometry('torus', () => new THREE.TorusGeometry(1, 0.12, 8, 24));

export function standardMaterial(
  color: THREE.ColorRepresentation,
  roughness = 0.72,
  metalness = 0,
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function woodMaterial(
  paintColor: THREE.ColorRepresentation | undefined,
  baseColor = '#b88750',
): THREE.MeshStandardMaterial {
  if (paintColor) return new THREE.MeshStandardMaterial({ color: paintColor, roughness: 0.52 });
  let texture = woodTextures.get(baseColor);
  if (!texture) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to create the furniture wood texture.');
    context.fillStyle = baseColor;
    context.fillRect(0, 0, canvas.width, canvas.height);
    let seed = 31;
    for (let index = 0; index < 180; index += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const y = (seed / 0x100000000) * canvas.height;
      const bend = ((seed >>> 8) % 9) - 4;
      context.beginPath();
      context.moveTo(0, y);
      context.bezierCurveTo(150, y + bend, 350, y - bend, 512, y + bend / 2);
      context.strokeStyle = `rgba(56,34,19,${0.06 + (seed % 10) / 100})`;
      context.lineWidth = 1 + (seed % 3);
      context.stroke();
    }
    texture = registerCachedTexture(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    woodTextures.set(baseColor, texture);
  }
  return new THREE.MeshStandardMaterial({ map: texture, roughness: 0.52 });
}

export function addMesh(
  parent: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: THREE.Vector3,
  scale: THREE.Vector3,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.scale.copy(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addBox(
  parent: THREE.Group,
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  x = 0,
  y = height / 2,
  z = 0,
): THREE.Mesh {
  return addMesh(
    parent,
    boxGeometry(),
    material,
    new THREE.Vector3(x, y, z),
    new THREE.Vector3(width, height, depth),
  );
}

export function addCylinder(
  parent: THREE.Group,
  radius: number,
  height: number,
  material: THREE.Material,
  x = 0,
  y = height / 2,
  z = 0,
  segments = 24,
): THREE.Mesh {
  const geometry = segments === 24
    ? cylinderGeometry()
    : sharedGeometry(`cylinder-${segments}`, () => new THREE.CylinderGeometry(1, 1, 1, segments));
  return addMesh(
    parent,
    geometry,
    material,
    new THREE.Vector3(x, y, z),
    new THREE.Vector3(radius, height, radius),
  );
}

export function addSphere(
  parent: THREE.Group,
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  x = 0,
  y = height / 2,
  z = 0,
): THREE.Mesh {
  return addMesh(
    parent,
    sphereGeometry(),
    material,
    new THREE.Vector3(x, y, z),
    new THREE.Vector3(width / 2, height / 2, depth / 2),
  );
}

export function addBeam(
  parent: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  material: THREE.Material,
): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = addMesh(
    parent,
    cylinderGeometry(),
    material,
    new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5),
    new THREE.Vector3(radius, direction.length(), radius),
  );
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

export function addTorus(
  parent: THREE.Group,
  radius: number,
  tube: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotationX = Math.PI / 2,
): THREE.Mesh {
  const mesh = addMesh(
    parent,
    torusGeometry(),
    material,
    new THREE.Vector3(x, y, z),
    new THREE.Vector3(radius, radius, tube / 0.12),
  );
  mesh.rotation.x = rotationX;
  return mesh;
}
