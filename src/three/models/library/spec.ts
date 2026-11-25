import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface BuildSpec {
  width: number;
  depth: number;
  height: number;
  paint: string | null;
  variant?: string | null;
}

const prototypes = new Map<string, THREE.Group>();

export function cachedModel(
  key: string,
  spec: BuildSpec,
  create: () => THREE.Group,
): THREE.Group {
  const cacheKey = `${key}:${spec.width}:${spec.depth}:${spec.height}:${spec.variant ?? ''}`;
  let prototype = prototypes.get(cacheKey);
  if (!prototype) {
    prototype = create();
    prototype.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.userData.shared = true;
      const markShared = (material: THREE.Material) => {
        material.userData.shared = true;
      };
      if (Array.isArray(object.material)) object.material.forEach(markShared);
      else markShared(object.material);
    });
    prototype.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(prototype);
    const size = bounds.getSize(new THREE.Vector3());
    const scale = new THREE.Vector3(
      spec.width / Math.max(size.x, 0.0001),
      spec.height / Math.max(size.y, 0.0001),
      spec.depth / Math.max(size.z, 0.0001),
    );
    const center = bounds.getCenter(new THREE.Vector3());
    prototype.scale.copy(scale);
    prototype.position.set(-center.x * scale.x, -bounds.min.y * scale.y, -center.z * scale.z);
    prototype.updateMatrixWorld(true);
    prototypes.set(cacheKey, prototype);
  }
  const model = prototype.clone(true);
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const clone = (material: THREE.Material) => {
      if (!spec.paint || !material.userData.paintable) return material;
      const instance = material.clone();
      delete instance.userData.shared;
      if (instance instanceof THREE.MeshStandardMaterial) {
        instance.color.set(spec.paint);
      }
      return instance;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(clone)
      : clone(object.material);
  });
  return model;
}

export function paintable<T extends THREE.Material>(material: T): T {
  material.userData.paintable = true;
  return material;
}

export function shadow<T extends THREE.Mesh>(mesh: T): T {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function addBox(
  group: THREE.Group,
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  x = 0,
  y = height / 2,
  z = 0,
  bevel = 0,
): THREE.Mesh {
  const geometry = bevel > 0
    ? new RoundedBoxGeometry(width, height, depth, 3, Math.min(bevel, width / 4, height / 4, depth / 4))
    : new THREE.BoxGeometry(width, height, depth);
  const mesh = shadow(new THREE.Mesh(geometry, material));
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

export function addRoundedBox(
  group: THREE.Group,
  width: number,
  height: number,
  depth: number,
  material: THREE.Material,
  x = 0,
  y = height / 2,
  z = 0,
  radius = 0.01,
): THREE.Mesh {
  const geo = new RoundedBoxGeometry(width, height, depth, 4, Math.min(radius, width / 4, height / 4, depth / 4));
  const mesh = shadow(new THREE.Mesh(geo, material));
  mesh.position.set(x, y, z);
  mesh.userData.bevelRadius = radius;
  group.add(mesh);
  return mesh;
}

export function addBeam(
  group: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  width: number,
  height: number,
  material: THREE.Material,
): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = shadow(new THREE.Mesh(
    new THREE.BoxGeometry(width, height, direction.length()),
    material,
  ));
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction.normalize());
  group.add(mesh);
  return mesh;
}

export function addLimb(
  group: THREE.Group,
  start: THREE.Vector3,
  end: THREE.Vector3,
  radiusBottom: number,
  radiusTop: number,
  material: THREE.Material,
  segments = 20,
): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(end, start);
  const mesh = shadow(new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, direction.length(), segments),
    material,
  ));
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  group.add(mesh);
  return mesh;
}

export function roundedRect(width: number, depth: number, radius: number): THREE.Shape {
  const x = -width / 2;
  const y = -depth / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + depth - radius);
  shape.quadraticCurveTo(x + width, y + depth, x + width - radius, y + depth);
  shape.lineTo(x + radius, y + depth);
  shape.quadraticCurveTo(x, y + depth, x, y + depth - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}
