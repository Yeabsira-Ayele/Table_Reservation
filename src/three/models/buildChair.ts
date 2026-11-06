import * as THREE from 'three';
import {
  addBeam,
  addBox,
  addCylinder,
  addSphere,
  addTorus,
  standardMaterial,
} from './primitives';

export interface ChairOptions {
  variant?: string | null;
  color?: string | null;
  width: number;
  depth: number;
  height: number;
  modelBuilder?: string;
}

type ChairStyle = 'classic' | 'bistro' | 'oak' | 'dining' | 'horn' | 'pumpkin' | 'bar';

function resolveStyle(variant: string | null | undefined, modelBuilder?: string): ChairStyle {
  let variantStyle: ChairStyle | undefined;
  switch (variant?.toLocaleLowerCase()) {
    case 'bistro':
      variantStyle = 'bistro';
      break;
    case 'oak':
    case 'oak-bistro':
      variantStyle = 'oak';
      break;
    case 'dining':
    case 'dining-set':
      variantStyle = 'dining';
      break;
    case 'horn-chair':
    case 'horn':
      variantStyle = 'horn';
      break;
    case 'pumpkin':
    case 'pumpkin-chair':
      variantStyle = 'pumpkin';
      break;
    case 'bar':
    case 'bar-seat':
      variantStyle = 'bar';
      break;
  }
  if (variantStyle) return variantStyle;
  switch (modelBuilder) {
    case 'bistroSet': return 'bistro';
    case 'oakBistro': return 'oak';
    case 'diningSet': return 'dining';
    case 'hornChairTable':
    case 'hornChair': return 'horn';
    case 'pumpkinChair': return 'pumpkin';
    case 'barSeat': return 'bar';
    default: return 'classic';
  }
}

export function buildChair(options: ChairOptions): THREE.Group {
  const group = new THREE.Group();
  const style = resolveStyle(options.variant, options.modelBuilder);
  const width = Math.max(0.08, options.width);
  const depth = Math.max(0.08, options.depth);
  const height = Math.max(0.12, options.height);
  const seatY = height * (style === 'bar' ? 0.62 : 0.52);
  const upholstery = standardMaterial(
    options.color ?? (style === 'pumpkin' ? '#b7653d' : style === 'dining' ? '#566d69' : '#8b8175'),
    style === 'pumpkin' ? 0.84 : 0.58,
  );
  const wood = standardMaterial(style === 'oak' ? '#805334' : '#4b3529', 0.55);
  const metal = standardMaterial('#282b2d', 0.35, 0.72);
  const frame = style === 'bar' ? metal : wood;
  const seatThickness = Math.max(0.035, height * 0.09);

  if (style === 'bar') {
    const baseRadius = Math.min(width, depth) * 0.36;
    addCylinder(group, baseRadius, height * 0.07, metal, 0, height * 0.035, 0, 32);
    addCylinder(group, Math.min(width, depth) * 0.09, seatY * 0.86, metal, 0, seatY * 0.43, 0);
    addTorus(group, Math.min(width, depth) * 0.25, 0.025, metal, 0, seatY * 0.35, 0);
    addCylinder(group, width * 0.45, seatThickness, upholstery, 0, seatY, 0, 32);
    addBeam(
      group,
      new THREE.Vector3(-width * 0.32, seatY + seatThickness * 0.5, -depth * 0.27),
      new THREE.Vector3(-width * 0.32, height * 0.96, -depth * 0.27),
      Math.min(width, depth) * 0.035,
      metal,
    );
    addBeam(
      group,
      new THREE.Vector3(width * 0.32, seatY + seatThickness * 0.5, -depth * 0.27),
      new THREE.Vector3(width * 0.32, height * 0.96, -depth * 0.27),
      Math.min(width, depth) * 0.035,
      metal,
    );
    addBox(group, width * 0.76, height * 0.26, depth * 0.08, upholstery, 0, height * 0.82, -depth * 0.31);
    return group;
  }

  const legWidth = Math.min(0.055, width * 0.13, depth * 0.13);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      addBox(
        group,
        legWidth,
        seatY - seatThickness / 2,
        legWidth,
        frame,
        x * (width * 0.37),
        (seatY - seatThickness / 2) / 2,
        z * (depth * 0.37),
      );
    }
  }

  if (style === 'pumpkin') {
    addSphere(group, width * 0.92, seatThickness * 1.65, depth * 0.92, upholstery, 0, seatY, depth * 0.03);
  } else {
    addBox(group, width * 0.92, seatThickness, depth * 0.9, upholstery, 0, seatY, depth * 0.02);
  }

  const backHeight = height * (style === 'horn' ? 0.38 : 0.33);
  const backY = seatY + seatThickness / 2 + backHeight / 2;
  const backZ = -depth * 0.4;
  if (style === 'bistro' || style === 'oak') {
    addBox(group, width * 0.84, backHeight * 0.72, depth * 0.07, wood, 0, backY, backZ);
    for (const x of [-1, 1]) {
      addBox(group, width * 0.07, backHeight * 0.58, depth * 0.08, wood, x * width * 0.33, backY, backZ + depth * 0.01);
    }
    for (const x of [-0.18, 0, 0.18]) {
      if (Math.abs(x) < width * 0.4) {
        addBox(group, width * 0.035, backHeight * 0.44, depth * 0.045, frame, x * width, backY, backZ + depth * 0.015);
      }
    }
  } else {
    addBox(
      group,
      width * 0.88,
      backHeight,
      depth * 0.08,
      upholstery,
      0,
      backY,
      backZ,
    );
    if (style === 'dining') {
      addBox(group, width * 0.96, height * 0.045, depth * 0.15, wood, 0, backY + backHeight * 0.42, backZ);
    } else if (style === 'horn') {
      for (const side of [-1, 1]) {
        addBeam(
          group,
          new THREE.Vector3(side * width * 0.34, backY + backHeight * 0.2, backZ),
          new THREE.Vector3(side * width * 0.46, height * 0.98, backZ + depth * 0.06),
          Math.max(0.012, width * 0.035),
          wood,
        );
      }
    }
  }
  return group;
}
