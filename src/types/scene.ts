// Shapes of the decor/furniture layout: what the 3D scene draws, what the admin edits, and what the
// backend stores (GET /scene, PUT /admin/scene). Pure data, no three.js imports, so the backend can copy it.

export const MODEL_KINDS = [
  'hornChair',
  'bistroSet',
  'oakBistro',
  'diningSet',
  'boothSofa',
  'pumpkinChair',
  'barStools',
  'videoWall',
  'arecaPalm',
  'braidedFicus',
  'lushFicus',
  'flowerVase',
  'yarrowBouquet',
  'wineGlass',
] as const;
export type ModelKind = (typeof MODEL_KINDS)[number];

export const FLOOR_KINDS = ['tile', 'oak', 'polished'] as const;
export type FloorKind = (typeof FLOOR_KINDS)[number];

export type TransformMode = 'translate' | 'rotate' | 'scale';

/** The parts of the original restaurant that are now movable as a whole (see three/environments/index.ts). */
export const PART_IDS = ['walls', 'entrance', 'kitchen', 'toilet', 'bar', 'featureWall'] as const;
export type PartId = (typeof PART_IDS)[number];

/** Where one built-in part sits instead of its original place. Absent = untouched. */
export interface PartOverride {
  x: number;
  y: number;
  z: number;
  rotY: number;
  sx: number;
  sy: number;
  sz: number;
  hidden?: boolean;
}
export type PartOverrides = Partial<Record<PartId, PartOverride>>;

/** What is selected in the 3D editor. Table ids are the backend table_id (negative = not saved yet). */
export type EditSelection =
  | { kind: 'object'; id: string }
  | { kind: 'part'; id: PartId }
  | { kind: 'table'; id: number }
  | null;

/** One placed object. Units are metres and degrees, in the same coordinate system as the restaurant. */
export interface SceneObject {
  id: string; // client-generated, stable
  kind: ModelKind;
  x: number;
  y: number; // height above the floor (0 = standing on it)
  z: number;
  rotY: number; // degrees around the vertical axis
  sx: number; // scale per axis, 1 = original size
  sy: number;
  sz: number;
  locked?: boolean; // cannot be moved in the editor
  hidden?: boolean; // not drawn (kept in the layout)
}

export interface SceneLayout {
  objects: SceneObject[];
  floor: FloorKind;
  parts?: PartOverrides; // moved / resized / hidden built-in parts
}

export const EMPTY_LAYOUT: SceneLayout = { objects: [], floor: 'tile', parts: {} };

/** GET /scene and GET /admin/scene */
export interface SceneResponse {
  version: string; // changes on every save; sent back as base_version
  layout: SceneLayout | null; // null = nothing saved yet
  updated_at?: string | null;
}

/** PUT /admin/scene */
export interface SaveSceneRequest extends SceneLayout {
  base_version: string;
}
export interface SaveSceneResponse {
  version: string;
  updated_at: string;
}

// Limits shared by the editor and the backend validation.
export const SCENE_LIMITS = {
  maxObjects: 400,
  x: [-12, 8] as const, // room is x -10..6, plus margin
  z: [-11, 12] as const, // room is z -7..7, plus the patio
  y: [-1, 6] as const,
  scale: [0.1, 6] as const,
  partX: [-30, 30] as const, // built-in parts may be moved further than decor
  partZ: [-30, 30] as const,
  partY: [-3, 6] as const,
};
