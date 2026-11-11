// sofa-app/components/seatedPerson.ts
// A stylized seated guest for the OakBistro chair. Built in the chair's local space:
// front = +z, back = -z, floor = y 0. Add it as a CHILD of the chair group so it
// rotates and moves with the chair.
import * as THREE from "three";

export type PersonOptions = {
  skin?: string;
  hair?: string;
  shirt?: string;
  pants?: string;
  shoes?: string;
  seatHeight?: number;
};

const UP = new THREE.Vector3(0, 1, 0);

function limb(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, 20, 1), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}

function ball(
  x: number,
  y: number,
  z: number,
  r: number,
  mat: THREE.Material,
  sx = 1,
  sy = 1,
  sz = 1
) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function buildSeatedPerson(opts: PersonOptions = {}) {
  const {
    skin = "#8d5a3b",
    hair = "#17120f",
    shirt = "#2f4a6b",
    pants = "#2a2a31",
    shoes = "#3b251a",
    seatHeight = 0.54,
  } = opts;
  const floorOffset = seatHeight - 0.54;

  const mat = (color: string, roughness: number) => new THREE.MeshStandardMaterial({ color, roughness });
  const M = {
    skin: mat(skin, 0.65),
    hair: mat(hair, 0.9),
    shirt: mat(shirt, 0.9),
    pants: mat(pants, 0.85),
    shoes: mat(shoes, 0.55),
    dark: mat("#0d0d0d", 0.35),
  };

  const g = new THREE.Group();
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  /* ---- pelvis + torso ---- */
  g.add(ball(0, 0.54, -0.08, 0.135, M.pants, 1.15, 0.7, 1));

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.26, 8, 20), M.shirt);
  torso.position.set(0, 0.79, -0.12);
  torso.rotation.x = 0.08; // relaxed, slightly forward lean like the reference silhouette
  torso.scale.set(1.05, 1, 0.68);
  torso.castShadow = torso.receiveShadow = true;
  g.add(torso);

  /* ---- legs (thigh on the seat, shin dropping to the floor) ---- */
  for (const sx of [-1, 1]) {
    const hip = v(sx * 0.1, 0.545, -0.06);
    const knee = v(sx * 0.115, 0.55, 0.27);
    const ankleZ = sx < 0 ? 0.25 : 0.21; // feet tucked back, one a bit further than the other
    const ankle = v(sx * 0.115, 0.075 - floorOffset, ankleZ);
    g.add(limb(hip, knee, 0.068, 0.054, M.pants));
    g.add(ball(knee.x, knee.y, knee.z, 0.056, M.pants));
    g.add(limb(knee, ankle, 0.052, 0.036, M.pants));

    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 6, 14), M.shoes);
    foot.rotation.x = Math.PI / 2; // lay the capsule along z
    foot.scale.set(1.25, 1, 0.75);
    foot.position.set(sx * 0.115, 0.028 - floorOffset, ankleZ + 0.06);
    foot.name = "seated-person-foot";
    foot.castShadow = foot.receiveShadow = true;
    g.add(foot);
  }

  /* ---- arms: forearms resting on the thighs ---- */
  for (const sx of [-1, 1]) {
    const shoulder = v(sx * 0.17, 1.0, -0.1);
    const elbow = v(sx * 0.175, 0.76, -0.03);
    const wrist = v(sx * 0.12, 0.63, 0.15);
    g.add(ball(shoulder.x, shoulder.y, shoulder.z, 0.05, M.shirt));
    g.add(limb(shoulder, elbow, 0.042, 0.036, M.shirt));
    g.add(ball(elbow.x, elbow.y, elbow.z, 0.037, M.shirt));
    g.add(limb(elbow, wrist, 0.034, 0.026, M.skin));
    g.add(ball(sx * 0.115, 0.64, 0.18, 0.03, M.skin, 1, 0.55, 1.3));
  }

  /* ---- neck + head (head pivots at the neck so it can turn) ---- */
  g.add(limb(v(0, 1.0, -0.09), v(0, 1.12, -0.05), 0.05, 0.045, M.skin));

  const head = new THREE.Group();
  head.position.set(0, 1.12, -0.05);
  head.rotation.x = 0.22; // head tilted slightly down, as in the reference
  head.add(ball(0, 0.09, 0.02, 0.095, M.skin, 0.92, 1.08, 1)); // skull
  head.add(ball(-0.035, 0.1, 0.104, 0.009, M.dark)); // eyes
  head.add(ball(0.035, 0.1, 0.104, 0.009, M.dark));
  head.add(ball(0, 0.083, 0.113, 0.014, M.skin)); // nose
  head.add(ball(-0.09, 0.09, 0.01, 0.02, M.skin, 0.6, 1, 0.9)); // ears
  head.add(ball(0.09, 0.09, 0.01, 0.02, M.skin, 0.6, 1, 0.9));

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), M.hair);
  hairCap.position.set(0, 0.09, 0.02);
  hairCap.rotation.x = -0.45; // raises the hairline at the front, covers the back
  hairCap.scale.set(0.96, 1.12, 1.03);
  hairCap.castShadow = true;
  head.add(hairCap);
  g.add(head);

  /* ---- tiny idle motion: breathing + slow head turn ---- */
  const update = (t: number) => {
    torso.scale.y = 1 + Math.sin(t * 1.6) * 0.008;
    head.rotation.y = Math.sin(t * 0.5) * 0.12;
    head.rotation.x = 0.22 + Math.sin(t * 0.37) * 0.03;
  };

  const dispose = () => Object.values(M).forEach((m) => m.dispose());

  g.position.y = floorOffset;
  return { group: g, update, dispose };
}