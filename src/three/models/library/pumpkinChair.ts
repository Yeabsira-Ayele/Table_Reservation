import * as THREE from 'three';
import { fabricMaterial } from '../materials/furniture';
import { cachedModel, paintable, shadow, type BuildSpec } from './spec';

export const NATIVE = { width: 1, depth: 1, height: 0.7 };
export type { BuildSpec } from './spec';

function createPumpkinChair(spec: BuildSpec): THREE.Group {
  const group = new THREE.Group();
  const boucle = paintable(fabricMaterial('boucle', '#8a2a1c'));
  const radius = Math.min(spec.width, spec.depth) * 0.48;
  const backHeight = spec.height * 0.43;
  const geometry = new THREE.SphereGeometry(1, 40, 28);
  const lobes = 11;
  for (let index = 0; index < lobes; index += 1) {
    const angle = index * Math.PI * 2 / lobes;
    const back = (1 - Math.cos(angle)) / 2;
    const height = spec.height * (0.57 + 0.43 * Math.pow(back, 1.15));
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    const lobe = shadow(new THREE.Mesh(geometry, boucle));
    lobe.scale.set(spec.width * 0.15, height / 2, spec.depth * 0.19);
    lobe.position.set(0, height / 2 - 0.005, radius);
    lobe.rotation.x = 0.08 + 0.3 * back;
    pivot.add(lobe);
    group.add(pivot);
  }
  const core = shadow(new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.04, spec.height * 0.29, 48),
    boucle,
  ));
  core.position.y = spec.height * 0.145;
  group.add(core);
  const seat = shadow(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), boucle));
  seat.scale.set(spec.width * 0.36, spec.height * 0.16, spec.depth * 0.36);
  seat.position.y = spec.height * 0.29;
  group.add(seat);
  void backHeight;
  return group;
}

export function buildOriginalPumpkinChair(spec: BuildSpec): THREE.Group {
  return cachedModel('pumpkinChair', spec, () => createPumpkinChair(spec));
}

export function build(spec: BuildSpec): THREE.Group {
  return buildOriginalPumpkinChair(spec);
}

export function buildOttoman(spec: BuildSpec): THREE.Group {
  return cachedModel('pumpkinChair-ottoman', spec, () => {
    const group = new THREE.Group();
    const boucle = paintable(fabricMaterial('boucle', '#8a2a1c'));
    const radius = Math.min(spec.width, spec.depth) * 0.27;
    const core = shadow(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.1, spec.height * 0.62, 40), boucle));
    core.position.y = spec.height * 0.31;
    group.add(core);
    const pad = shadow(new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.76, radius * 0.8, spec.height * 0.22, 40), boucle));
    pad.position.y = spec.height * 0.71;
    group.add(pad);
    return group;
  });
}
