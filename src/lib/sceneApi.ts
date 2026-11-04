import { api, ApiError } from '@/lib/api';
import {
  EMPTY_LAYOUT,
  SCENE_LIMITS,
  type FloorKind,
  type ModelKind,
  type PartId,
  type PartOverrides,
  type SaveSceneRequest,
  type SaveSceneResponse,
  type SceneLayout,
  type SceneObject,
  type SceneResponse,
} from '@/types/scene';

/**
 * The only place that loads and saves the decor layout.
 *   GET /scene          public: what customers see
 *   PUT /admin/scene    admin: saves it (see backend/scene in this package)
 * If the backend does not have those routes yet (404), everything falls back to this browser's
 * localStorage so the editor can still be tried. The admin screen says so when that happens.
 */

export type StorageKind = 'server' | 'browser';
export interface LoadedScene {
  version: string;
  layout: SceneLayout;
  storage: StorageKind;
}

const LOCAL_KEY = 'restaurant.scene.v1';

const num = (v: unknown, lo: number, hi: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
const finite = (v: unknown, fallback = 0) =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;

/** Accepts anything that came from the network or storage and returns a layout that is safe to draw. */
export function sanitizeLayout(raw: unknown): SceneLayout {
  const r = raw as { objects?: unknown; floor?: unknown } | null;
  if (!r || typeof r !== 'object') return EMPTY_LAYOUT;
  const objects: SceneObject[] = [];
  const seen = new Set<string>();
  for (const o of Array.isArray(r.objects) ? r.objects.slice(0, SCENE_LIMITS.maxObjects) : []) {
    const x = o as Partial<SceneObject> | null;
    if (!x || typeof x.id !== 'string' || !x.id || seen.has(x.id)) continue;
    if (typeof x.kind !== 'string' || !x.kind) continue;
    seen.add(x.id);
    const [s0, s1] = SCENE_LIMITS.scale;
    objects.push({
      id: x.id,
      kind: x.kind as ModelKind,
      x: finite(x.x),
      y: num(x.y, ...SCENE_LIMITS.y, 0),
      z: finite(x.z),
      rotY: num(x.rotY, -3600, 3600, 0),
      sx: num(x.sx, s0, s1, 1),
      sy: num(x.sy, s0, s1, 1),
      sz: num(x.sz, s0, s1, 1),
      ...(x.locked ? { locked: true } : {}),
      ...(x.hidden ? { hidden: true } : {}),
    });
  }
  const floor: FloorKind = typeof r.floor === 'string' ? r.floor : '';
  const parts: PartOverrides = {};
  const rawParts = (r as { parts?: Record<string, Partial<Record<string, unknown>>> }).parts;
  for (const [id, p] of Object.entries(rawParts ?? {})) {
    if (!p || typeof p !== 'object') continue;
    const [s0, s1] = SCENE_LIMITS.scale;
    parts[id as PartId] = {
      x: finite(p.x),
      y: num(p.y, ...SCENE_LIMITS.partY, 0),
      z: finite(p.z),
      rotY: num(p.rotY, -3600, 3600, 0),
      sx: num(p.sx, s0, s1, 1),
      sy: num(p.sy, s0, s1, 1),
      sz: num(p.sz, s0, s1, 1),
      ...(p.hidden ? { hidden: true } : {}),
    };
  }
  return { objects, floor, parts };
}

function readLocal(): { version: string; layout: SceneLayout } {
  try {
    const t = localStorage.getItem(LOCAL_KEY);
    if (t) {
      const p = JSON.parse(t) as { version?: string; layout?: unknown };
      return { version: String(p.version ?? '0'), layout: sanitizeLayout(p.layout) };
    }
  } catch {
    /* private mode or corrupt: start empty */
  }
  return { version: '0', layout: EMPTY_LAYOUT };
}

export async function loadScene(): Promise<LoadedScene> {
  try {
    const res = await api<SceneResponse>('/scene');
    return { version: res.version, layout: sanitizeLayout(res.layout), storage: 'server' };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return { ...readLocal(), storage: 'browser' };
    throw e;
  }
}

/** Saves the layout. Returns the new version. Throws ApiError (409 = someone else saved first). */
export async function saveScene(layout: SceneLayout, baseVersion: string, storage: StorageKind): Promise<string> {
  if (storage === 'browser') {
    const version = String(Number(baseVersion) + 1 || 1);
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ version, layout }));
    return version;
  }
  const body: SaveSceneRequest = { base_version: baseVersion, ...layout };
  const res = await api<SaveSceneResponse>('/admin/scene', { method: 'PUT', body: JSON.stringify(body) });
  return res.version;
}
