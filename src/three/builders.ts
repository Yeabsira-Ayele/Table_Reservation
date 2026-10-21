import * as THREE from 'three';

/** Tiny helpers that create shadow-casting primitives and attach them to a parent. */
export function makeBuilders(root: THREE.Object3D) {
  const box = (
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent?: THREE.Object3D | null,
  ) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    (parent ?? root).add(o);
    return o;
  };

  const cyl = (
    rt: number,
    rb: number,
    h: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent?: THREE.Object3D | null,
    seg = 24,
  ) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    (parent ?? root).add(o);
    return o;
  };

  return { box, cyl };
}
