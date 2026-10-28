import * as THREE from 'three';
import { SCENE_LIMITS, type ModelKind, type SceneObject } from '@/types/scene';
import type { Materials } from './materials';
import { MODELS } from './models';

/**
 * Owns every decor/furniture object in the scene. The engine hands it the full list from the admin
 * (or from the backend, for customers) and it adds, removes, moves and re-builds only what changed.
 *
 * One model is built once per kind and then cloned for each copy. Clones share geometry, materials and
 * textures, so adding 50 plants costs almost no extra memory.
 */
export class SceneObjects {
  readonly root = new THREE.Group();
  private items = new Map<string, { obj: THREE.Group; kind: ModelKind; data: SceneObject }>();
  private protos = new Map<ModelKind, THREE.Group>();
  private ownMaterials: Set<THREE.Material>;

  constructor(
    private scene: THREE.Scene,
    private M: Materials,
    private getEnv: () => THREE.Texture,
  ) {
    this.root.name = 'scene-objects';
    this.scene.add(this.root);
    // Materials owned by the engine (not by the models) must never be disposed here.
    this.ownMaterials = new Set(Object.values(M).flat() as THREE.Material[]);
  }

  // ---------- public ----------

  /** Makes the scene match `list`. Cheap when nothing changed. */
  sync(list: SceneObject[]) {
    const wanted = new Set(list.map((o) => o.id));
    for (const [id, it] of this.items) {
      if (!wanted.has(id)) {
        this.root.remove(it.obj);
        this.items.delete(id);
      }
    }
    for (const data of list) {
      const have = this.items.get(data.id);
      if (!have || have.kind !== data.kind) {
        if (have) this.root.remove(have.obj);
        const obj = this.instantiate(data);
        this.root.add(obj);
        this.items.set(data.id, { obj, kind: data.kind, data });
      } else {
        have.data = data;
      }
      this.applyTransform(this.items.get(data.id)!.obj, data);
    }
  }

  get(id: string): THREE.Group | undefined {
    return this.items.get(id)?.obj;
  }

  data(id: string): SceneObject | undefined {
    return this.items.get(id)?.data;
  }

  /** Things the pointer can hit. */
  pickables(): THREE.Object3D[] {
    return [...this.items.values()].filter((i) => i.obj.visible).map((i) => i.obj);
  }

  /** The object id for a mesh the raycaster hit, or null. */
  idOf(hit: THREE.Object3D): string | null {
    let o: THREE.Object3D | null = hit;
    while (o) {
      if (typeof o.userData.sid === 'string') return o.userData.sid;
      o = o.parent;
    }
    return null;
  }

  /** Reads the current position/rotation/scale of an object back as a patch (used while dragging the gizmo). */
  readTransform(id: string): Partial<SceneObject> | null {
    const o = this.items.get(id)?.obj;
    if (!o) return null;
    const [x0, x1] = SCENE_LIMITS.x;
    const [z0, z1] = SCENE_LIMITS.z;
    const [y0, y1] = SCENE_LIMITS.y;
    const [s0, s1] = SCENE_LIMITS.scale;
    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    // Keep the object inside the allowed area while it is being dragged.
    o.position.set(clamp(o.position.x, x0, x1), clamp(o.position.y, y0, y1), clamp(o.position.z, z0, z1));
    o.scale.set(clamp(o.scale.x, s0, s1), clamp(o.scale.y, s0, s1), clamp(o.scale.z, s0, s1));
    return {
      x: o.position.x,
      y: o.position.y,
      z: o.position.z,
      rotY: THREE.MathUtils.radToDeg(o.rotation.y),
      sx: o.scale.x,
      sy: o.scale.y,
      sz: o.scale.z,
    };
  }

  dispose() {
    this.scene.remove(this.root);
    this.items.clear();
    for (const proto of this.protos.values()) this.disposeTree(proto);
    this.protos.clear();
  }

  // ---------- internals ----------

  private applyTransform(o: THREE.Group, d: SceneObject) {
    o.position.set(d.x, d.y, d.z);
    o.rotation.set(0, THREE.MathUtils.degToRad(d.rotY), 0);
    o.scale.set(d.sx, d.sy, d.sz);
    o.visible = !d.hidden;
  }

  private instantiate(d: SceneObject): THREE.Group {
    const wrapper = new THREE.Group();
    wrapper.rotation.order = 'YXZ'; // so the gizmo can turn it all the way round without the angle flipping
    wrapper.userData.sid = d.id;
    wrapper.add(this.proto(d.kind).clone(true));
    return wrapper;
  }

  private proto(kind: ModelKind): THREE.Group {
    let p = this.protos.get(kind);
    if (p) return p;
    const def = MODELS[kind];
    // The models were written with three's default colour handling; the restaurant turns it off for its
    // own materials. Building under the default keeps each model's colours exactly as designed.
    const prev = THREE.ColorManagement.enabled;
    THREE.ColorManagement.enabled = true;
    try {
      p = def.build({ M: this.M });
    } finally {
      THREE.ColorManagement.enabled = prev;
    }
    if (def.env > 0) this.addReflections(p, def.env);
    p.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.userData.model = kind;
    });
    this.protos.set(kind, p);
    return p;
  }

  /** The restaurant has no scene-wide environment map, so give the new models their own soft reflection. */
  private addReflections(group: THREE.Group, intensity: number) {
    const env = this.getEnv();
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.isMeshStandardMaterial && !std.envMap) {
          std.envMap = env;
          std.envMapIntensity = intensity;
          std.needsUpdate = true;
        }
      }
    });
  }

  private disposeTree(root: THREE.Object3D) {
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        if (!mat || this.ownMaterials.has(mat)) continue;
        for (const v of Object.values(mat)) {
          if (v && (v as THREE.Texture).isTexture && v !== (mat as THREE.MeshStandardMaterial).envMap) (v as THREE.Texture).dispose();
        }
        mat.dispose();
      }
    });
  }
}
