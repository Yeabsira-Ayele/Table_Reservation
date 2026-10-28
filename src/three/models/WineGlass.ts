import * as THREE from 'three';

// Plain-three.js version of WineGlass.tsx (that file used @react-three/fiber, which the restaurant engine does not).
// Same lathe profile. The original used a `transmission` material; that forces an extra full-scene render
// pass for every glass, so this uses ordinary transparency, which looks right at this size.

// [radius, height] outline: outer wall going up (foot -> stem -> bowl -> rim), then the inner wall back down.
const OUTER: [number, number][] = [
  [0.0, 0.0], [0.6, 0.0], [0.64, 0.025], [0.62, 0.05], [0.5, 0.09], [0.28, 0.14], [0.12, 0.2], [0.075, 0.3],
  [0.058, 0.5], [0.055, 0.9], [0.065, 1.15], [0.12, 1.3], [0.3, 1.45], [0.58, 1.68], [0.88, 2.0], [1.04, 2.35],
  [1.08, 2.7], [1.02, 3.1], [0.94, 3.45], [0.9, 3.62],
];
const INNER: [number, number][] = [
  [0.87, 3.62], [0.91, 3.45], [0.99, 3.1], [1.05, 2.7], [1.01, 2.35], [0.85, 2.0], [0.55, 1.72], [0.28, 1.55],
  [0.1, 1.5], [0.0, 1.48],
];
const HEIGHT_M = 0.22; // profile is 3.62 tall -> a 22 cm glass

export function buildWineGlass(): THREE.Group {
  const group = new THREE.Group();
  const pts = [...OUTER, ...INNER].map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#f4fbfb',
    transparent: true,
    opacity: 0.28,
    roughness: 0.03,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0,
    envMapIntensity: 1.6,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.setScalar(HEIGHT_M / 3.62);
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}
