import { BadRequestException } from '@nestjs/common';

// Mirrors src/types/scene.ts in the frontend. Keep the two lists in sync when you add a model.
export const MODEL_KINDS = [
  'hornChair', 'bistroSet', 'oakBistro', 'diningSet', 'boothSofa', 'pumpkinChair', 'barStools', 'videoWall',
  'arecaPalm', 'braidedFicus', 'lushFicus', 'flowerVase', 'yarrowBouquet', 'wineGlass', 'openKitchen', 'walnutPartition', 'walnutDivider', 'metalBarrier',
] as const;
export const PART_IDS = ['floor', 'walls', 'entrance', 'kitchen', 'toilet', 'bar', 'featureWall'] as const;
export const FLOOR_KINDS = ['tile', 'oak', 'polished'] as const;
export const LIMITS = { maxObjects: 400, x: [-12, 8], z: [-11, 12], y: [-1, 6], scale: [0.1, 6], partX: [-30, 30], partZ: [-30, 30], partY: [-3, 6] } as const;

export interface SceneObjectDto {
  id: string; kind: string; x: number; y: number; z: number; rotY: number;
  sx: number; sy: number; sz: number; locked?: boolean; hidden?: boolean;
}
export interface PartDto { x: number; y: number; z: number; rotY: number; sx: number; sy: number; sz: number; hidden?: boolean }
export interface SceneLayoutDto { objects: SceneObjectDto[]; floor: string; parts: Record<string, PartDto> }

const inRange = (v: unknown, [a, b]: readonly [number, number] | readonly number[]) =>
  typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;

/** Throws 400 with a readable list of problems. Returns the cleaned layout (only known fields are kept). */
export function validateLayout(body: unknown): SceneLayoutDto {
  const b = body as { objects?: unknown; floor?: unknown } | null;
  if (!b || typeof b !== 'object' || !Array.isArray(b.objects)) throw new BadRequestException('objects must be a list');
  if (b.objects.length > LIMITS.maxObjects) throw new BadRequestException(`At most ${LIMITS.maxObjects} objects`);
  if (!FLOOR_KINDS.includes(b.floor as never)) throw new BadRequestException('Unknown floor finish');

  const problems: string[] = [];
  const ids = new Set<string>();
  const objects: SceneObjectDto[] = [];
  b.objects.forEach((raw, i) => {
    const o = raw as Partial<SceneObjectDto>;
    const at = `object ${i + 1}`;
    if (typeof o?.id !== 'string' || o.id.length < 1 || o.id.length > 64) return void problems.push(`${at}: bad id`);
    if (ids.has(o.id)) return void problems.push(`${at}: duplicate id`);
    ids.add(o.id);
    if (!MODEL_KINDS.includes(o.kind as never)) return void problems.push(`${at}: unknown model "${String(o.kind)}"`);
    if (!inRange(o.x, LIMITS.x) || !inRange(o.z, LIMITS.z) || !inRange(o.y, LIMITS.y)) return void problems.push(`${at}: position is outside the allowed area`);
    if (!inRange(o.rotY, [-3600, 3600])) return void problems.push(`${at}: bad rotation`);
    if (![o.sx, o.sy, o.sz].every((s) => inRange(s, LIMITS.scale))) return void problems.push(`${at}: size must be between ${LIMITS.scale[0]} and ${LIMITS.scale[1]}`);
    objects.push({
      id: o.id, kind: o.kind as string, x: o.x!, y: o.y!, z: o.z!, rotY: o.rotY!, sx: o.sx!, sy: o.sy!, sz: o.sz!,
      ...(o.locked ? { locked: true } : {}), ...(o.hidden ? { hidden: true } : {}),
    });
  });
  // Built-in restaurant parts that were moved, turned, resized or hidden.
  const parts: Record<string, PartDto> = {};
  const rawParts = (body as { parts?: unknown }).parts;
  if (rawParts !== undefined && (typeof rawParts !== 'object' || rawParts === null || Array.isArray(rawParts))) problems.push('parts must be an object');
  else if (rawParts) {
    for (const [id, raw] of Object.entries(rawParts as Record<string, Partial<PartDto>>)) {
      if (!PART_IDS.includes(id as never)) { problems.push(`unknown part "${id}"`); continue; }
      const p = raw ?? {};
      if (!inRange(p.x, LIMITS.partX) || !inRange(p.z, LIMITS.partZ) || !inRange(p.y, LIMITS.partY) || !inRange(p.rotY, [-3600, 3600])) { problems.push(`part ${id}: position or rotation out of range`); continue; }
      if (![p.sx, p.sy, p.sz].every((s) => inRange(s, LIMITS.scale))) { problems.push(`part ${id}: size out of range`); continue; }
      parts[id] = { x: p.x!, y: p.y!, z: p.z!, rotY: p.rotY!, sx: p.sx!, sy: p.sy!, sz: p.sz!, ...(p.hidden ? { hidden: true } : {}) };
    }
  }
  if (problems.length) throw new BadRequestException(problems.slice(0, 10));
  return { objects, floor: b.floor as string, parts };
}
