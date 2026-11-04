import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
// [ROOM CHANGE 1] new import
import { ROOM } from '@/lib/legacyRoom';
import { STATUS_COLORS, STATUS_LABEL } from '@/lib/threeLib/tables';
import type { MarkerState, TableDef, ViewMode } from '@/lib/types';
import { buildEnvironment } from './environments/index';
import { buildTable, type BuiltTable } from './furniture';
import { createMaterials, type Materials } from './materials';
// [SCENE] decor / furniture / built-in parts / table editing
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { SCENE_LIMITS, type EditSelection, type FloorKind, type PartId, type PartOverrides, type SceneObject, type TransformMode } from '@/types/scene';
import { createOakFloor } from './floors/oak';
import { createPolishedFloor } from './floors/polished';
import { SceneObjects } from './SceneObjects';

export interface EngineCallbacks {
  /** Called with a table id, or null when the empty scene is clicked. */
  onPick: (id: number | null) => void;
  /** Called every frame with the compass needle rotation in degrees. */
  onAzimuth: (deg: number) => void;
  /** [SCENE] Edit mode only: what was clicked (a decor object, a built-in part or a table), or null for empty space. */
  onEditPick?: (sel: EditSelection) => void;
  /** [SCENE] Edit mode only: the gizmo changed the selection. `final` is true when the drag ends. Tables only report x, z, rotY. */
  onEditChange?: (sel: Exclude<EditSelection, null>, patch: Partial<SceneObject>, final: boolean) => void;
}

// [ROOM CHANGE 2] camera positions follow the room centre (ROOM.cx)
const HOME = new THREE.Vector3(ROOM.cx + 13, 14, 15);

// ---------- Floor plan framing (TUNE THESE) ----------
// Half-width (x) and half-depth (z) of everything the 2D view must show,
// and the z coordinate of its centre. The camera height is computed from these
// and the canvas aspect ratio, so the whole area fits on phones and desktops.
// Still cut off?  -> increase PLAN_HALF_W / PLAN_HALF_D.
// Room too small on screen? -> decrease them.
// Room too high or low on screen?  -> change PLAN_CZ (bigger = room moves up).
const PLAN_HALF_W = 12;
const PLAN_HALF_D = 13.5;
const PLAN_CZ = 3.5;
const PLAN_MARGIN = 1.06;
// Azimuth used in plan view. 0 = room edges line up with the screen edges.
// If the room is straight but rotated/upside-down, try Math.PI, Math.PI / 2 or -Math.PI / 2.
const PLAN_AZIMUTH = 0;

export class RestaurantEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  private controls: OrbitControls;
  private tables = new Map<number, BuiltTable>();
  private M!: Materials;
  private layoutKey = '';
  private lastMarkers: Record<number, MarkerState> = {};
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private goal: THREE.Vector3 | null = null;
  private mode: ViewMode = '3d';
  private down: [number, number] | null = null;
  private frame = 0;
  private resizeObserver: ResizeObserver;

  // [SCENE]
  private objects!: SceneObjects;
  private parts = new Map<PartId, THREE.Group>();
  private envMap: THREE.WebGLRenderTarget | null = null;
  private floorMesh: THREE.Mesh | null = null;
  private tileFloor: THREE.Material | null = null;
  private floorExtra: { dispose: () => void } | null = null;
  private floorKind: FloorKind = 'tile';
  private editMode = false;
  private gizmo: TransformControls | null = null;
  private gizmoHelper: THREE.Object3D | null = null;
  private gizmoBusy = false; // true while dragging the gizmo (and a moment after) so that drag's pointerup is not a click
  private tMode: TransformMode = 'translate';
  private sel: EditSelection = null;
  private selBox: THREE.Box3Helper | null = null;
  private tableDefs: TableDef[] = [];

  constructor(
    private canvas: HTMLCanvasElement,
    private callbacks: EngineCallbacks,
  ) {
    // Keep colours identical to the original page (no linear colour conversion).
    THREE.ColorManagement.enabled = false;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    this.scene.background = null;
    this.renderer.setClearColor(0x000000, 0);

    this.camera.position.copy(HOME);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = false;
    // [ROOM CHANGE 3] orbit around the room centre (was 0, 0, 0)
    this.controls.target.set(ROOM.cx, 0, 0);
    this.controls.maxPolarAngle = 1.5;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 70; // was 45: narrow screens need a higher plan camera

    this.addLights();

    this.M = createMaterials();
    buildEnvironment(this.scene, this.M);

    // [SCENE] objects, movable built-in parts, and the floor mesh whose finish can be swapped
    this.objects = new SceneObjects(this.scene, this.M, () => this.getEnvMap());
    for (const id of ['walls', 'entrance', 'kitchen', 'toilet', 'bar', 'featureWall']) {
      const g = this.scene.getObjectByName(`part:${id}`) as THREE.Group | undefined;
      if (!g) continue;
      g.userData.home = { x: g.position.x, y: g.position.y, z: g.position.z };
      this.parts.set(id, g);
    }
    this.floorMesh = (this.scene.getObjectByName('restaurant-floor') as THREE.Mesh) ?? null;
    this.tileFloor = (this.floorMesh?.material as THREE.Material) ?? null;
    // Tables are added later by setTables(), once the backend has answered.

    // Dev helper: shows the real extents of everything built, to help tune PLAN_* above.
    if (process.env.NODE_ENV !== 'production') {
      const box = new THREE.Box3().setFromObject(this.scene);
      console.log('[RestaurantEngine] scene bounds', {
        min: box.min.toArray().map((n) => +n.toFixed(1)),
        max: box.max.toArray().map((n) => +n.toFixed(1)),
      });
    }

    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);

    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(canvas.parentElement ?? canvas);
    this.resize();
    this.loop();
  }

  private addLights() {
    // Intensities are multiplied by PI to reproduce the legacy light model of the original page.
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b8b0, 1.0 * Math.PI));
    const sun = new THREE.DirectionalLight(0xffffff, 2.0 * Math.PI);
    sun.position.set(-12, 18, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 });
    sun.shadow.bias = -0.0004;
    this.scene.add(sun);
  }

  // ---------- Public API ----------

  // [SCENE] ---- decor, built-in parts, floor, editing ----

  /** Draws these decor objects. Only the differences are applied. */
  setSceneObjects(list: SceneObject[]) {
    this.objects.sync(list);
    this.refreshSelection();
  }

  /** Moves / turns / resizes / hides built-in parts. A part missing from `over` goes back to where it was built. */
  setParts(over: PartOverrides | undefined) {
    for (const [id, g] of this.parts) {
      const o = over?.[id];
      const h = g.userData.home as { x: number; y: number; z: number };
      if (o) {
        g.position.set(o.x, o.y, o.z);
        g.rotation.set(0, THREE.MathUtils.degToRad(o.rotY), 0);
        g.scale.set(o.sx, o.sy, o.sz);
        g.visible = !o.hidden;
      } else {
        g.position.set(h.x, h.y, h.z);
        g.rotation.set(0, 0, 0);
        g.scale.set(1, 1, 1);
        g.visible = true;
      }
    }
    this.refreshSelection();
  }

  /** Where each built-in part sits originally (its middle point). */
  getPartHomes(): Record<string, { x: number; y: number; z: number }> {
    const out: Record<string, { x: number; y: number; z: number }> = {};
    for (const [id, g] of this.parts) out[id] = { ...(g.userData.home as { x: number; y: number; z: number }) };
    return out;
  }

  /** Swaps the floor finish. 'tile' is the original floor. */
  setFloor(kind: FloorKind) {
    if (kind === this.floorKind || !this.floorMesh) return;
    this.floorKind = kind;
    this.floorExtra?.dispose();
    this.floorExtra = null;
    if (kind === 'tile' && this.tileFloor) {
      this.floorMesh.material = this.tileFloor;
      return;
    }
    const aniso = this.renderer.capabilities.getMaxAnisotropy();
    if (kind === 'oak') {
      const f = createOakFloor(ROOM.width, ROOM.depth, aniso);
      this.floorExtra = f;
      this.floorMesh.material = f.material;
    } else if (kind === 'polished') {
      const f = createPolishedFloor(this.renderer, ROOM.width, ROOM.depth, aniso);
      this.floorExtra = f;
      this.floorMesh.material = f.material;
    }
  }

  /** Turns the admin editing tools on or off: clicking picks things and the gizmo appears. */
  setEditMode(on: boolean) {
    if (on === this.editMode) return;
    this.editMode = on;
    if (on) {
      const tc = new TransformControls(this.camera, this.canvas);
      tc.setSpace('world');
      tc.setSize(0.8);
      tc.addEventListener('dragging-changed', (e: { value?: unknown }) => {
        const dragging = !!e.value;
        this.controls.enabled = !dragging;
        if (dragging) this.gizmoBusy = true;
        else {
          this.emitChange(true);
          setTimeout(() => (this.gizmoBusy = false), 0); // the pointerup that ends a drag must not count as a click
        }
      });
      tc.addEventListener('objectChange', () => this.emitChange(false));
      // r169+ draws the gizmo through getHelper(); older versions are the Object3D itself.
      const helper = (tc as unknown as { getHelper?: () => THREE.Object3D }).getHelper?.() ?? (tc as unknown as THREE.Object3D);
      helper.name = 'scene-gizmo';
      this.scene.add(helper);
      this.gizmo = tc;
      this.gizmoHelper = helper;
      this.refreshSelection();
    } else {
      this.removeGizmo();
      this.sel = null;
      this.updateSelectionBox();
    }
  }

  setTransformMode(mode: TransformMode) {
    this.tMode = mode;
    this.refreshSelection();
  }

  /** Marks what is selected (outline + gizmo). null clears it. */
  setSelection(sel: EditSelection) {
    this.sel = sel;
    this.refreshSelection();
  }

  /** Smoothly looks at the selection. */
  focusSelection() {
    const n = this.selectedNode();
    if (!n || this.mode === 'plan') return;
    const c = new THREE.Box3().setFromObject(n.obj).getCenter(new THREE.Vector3());
    const shift = c.sub(this.controls.target);
    this.controls.target.add(shift);
    this.camera.position.add(shift);
  }

  private getEnvMap(): THREE.Texture {
    if (this.envMap) return this.envMap.texture;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    this.envMap = target;
    return target.texture;
  }

  /** The 3D thing behind the current selection, and whether the gizmo may move it. */
  private selectedNode(): { obj: THREE.Object3D; movable: boolean } | null {
    const s = this.sel;
    if (!s) return null;
    if (s.kind === 'object') {
      const o = this.objects.get(s.id);
      const d = this.objects.data(s.id);
      return o && d ? { obj: o, movable: !d.locked && !d.hidden } : null;
    }
    if (s.kind === 'part') {
      const g = this.parts.get(s.id);
      return g ? { obj: g, movable: g.visible } : null;
    }
    const t = this.tables.get(s.id);
    return t ? { obj: t.group, movable: true } : null;
  }

  private refreshSelection() {
    const n = this.selectedNode();
    const tc = this.gizmo;
    if (tc) {
      const table = this.sel?.kind === 'table';
      const usable = !!n && n.movable && !(table && this.tMode === 'scale'); // tables keep their size
      if (usable && n) {
        tc.attach(n.obj);
        tc.setMode(this.tMode);
        // Things stand on the floor: turning is only around the vertical axis; tables also stay on the floor.
        tc.showX = this.tMode !== 'rotate';
        tc.showY = this.tMode !== 'rotate' && !table;
        tc.showZ = this.tMode !== 'rotate';
        tc.setTranslationSnap(table ? 0.25 : 0.05);
        tc.setRotationSnap(THREE.MathUtils.degToRad(table ? 15 : 5));
        tc.setScaleSnap(0.05);
      } else {
        tc.detach();
      }
    }
    this.updateSelectionBox();
  }

  private updateSelectionBox() {
    const n = this.editMode ? this.selectedNode() : null;
    if (!n || !n.obj.visible) {
      if (this.selBox) {
        this.scene.remove(this.selBox);
        this.selBox.dispose();
        this.selBox = null;
      }
      return;
    }
    if (!this.selBox) {
      this.selBox = new THREE.Box3Helper(new THREE.Box3(), new THREE.Color(0x3b82f6));
      (this.selBox.material as THREE.Material).depthTest = false;
      this.selBox.renderOrder = 6;
      this.scene.add(this.selBox);
    }
    this.selBox.box.setFromObject(n.obj);
  }

  private emitChange(final: boolean) {
    const s = this.sel;
    const cb = this.callbacks.onEditChange;
    const n = this.selectedNode();
    if (!s || !cb || !n) return;
    if (s.kind === 'object') {
      const patch = this.objects.readTransform(s.id);
      if (patch) cb(s, patch, final);
      return;
    }
    const o = n.obj;
    const clamp = (v: number, [a, b]: readonly [number, number]) => Math.min(b, Math.max(a, v));
    if (s.kind === 'table') {
      const deg = THREE.MathUtils.radToDeg(o.rotation.y);
      cb(s, { x: o.position.x, z: o.position.z, rotY: ((deg % 360) + 360) % 360 }, final);
      return;
    }
    const [s0, s1] = SCENE_LIMITS.scale;
    o.position.set(clamp(o.position.x, SCENE_LIMITS.partX), clamp(o.position.y, SCENE_LIMITS.partY), clamp(o.position.z, SCENE_LIMITS.partZ));
    o.scale.set(clamp(o.scale.x, [s0, s1]), clamp(o.scale.y, [s0, s1]), clamp(o.scale.z, [s0, s1]));
    cb(s, {
      x: o.position.x, y: o.position.y, z: o.position.z, rotY: THREE.MathUtils.radToDeg(o.rotation.y),
      sx: o.scale.x, sy: o.scale.y, sz: o.scale.z,
    }, final);
  }

  /** Puts every table group back at the position and turn its definition says. */
  private syncTableTransforms() {
    for (const d of this.tableDefs) {
      const g = this.tables.get(d.id)?.group;
      if (!g) continue;
      g.position.set(d.x, 0, d.z);
      g.rotation.y = ((d.rot ?? 0) * Math.PI) / 180;
    }
    this.updateSelectionBox();
  }

  private removeGizmo() {
    if (!this.gizmo) return;
    this.gizmo.detach();
    if (this.gizmoHelper) this.scene.remove(this.gizmoHelper);
    this.gizmo.dispose();
    this.gizmo = null;
    this.gizmoHelper = null;
    this.controls.enabled = true;
  }

  /** What a hit mesh belongs to (decor object, part or table), or null. Hidden things are skipped. */
  private selectionFor(hit: THREE.Object3D): EditSelection {
    for (let o: THREE.Object3D | null = hit; o; o = o.parent) if (!o.visible) return null;
    for (let o: THREE.Object3D | null = hit; o; o = o.parent) {
      if (typeof o.userData.sid === 'string') return { kind: 'object', id: o.userData.sid };
      if (typeof o.userData.part === 'string') return { kind: 'part', id: o.userData.part as PartId };
      if (typeof o.userData.tid === 'number') return { kind: 'table', id: o.userData.tid };
    }
    return null;
  }

  // [SCENE] ---- original API continues ----

  /** Spin the camera around the room centre by `deg` degrees (+ = clockwise from above). */
  rotateBy(deg: number) {
    if (this.mode === 'plan') return; // plan view stays straight
    this.goal = null; // cancel any camera animation in progress
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), (-deg * Math.PI) / 180);
    this.camera.position.copy(this.controls.target).add(offset);
  }

  setAutoRotate(on: boolean) {
    if (this.mode === 'plan') on = false;
    this.controls.autoRotate = on;
    this.controls.autoRotateSpeed = 1.5; // higher = faster
  }

  /** Replaces the tables in the scene with the ones from the backend. Skips work if nothing changed. */
  setTables(defs: TableDef[]) {
    this.tableDefs = defs;
    const key = JSON.stringify(defs);
    if (key === this.layoutKey) {
      this.syncTableTransforms(); // [SCENE] e.g. a drag that was refused: put the table back
      return;
    }
    this.layoutKey = key;

    this.tables.forEach(({ group }) => {
      this.scene.remove(group);
      group.traverse((o) => {
        const m = o as THREE.Mesh & THREE.Sprite;
        if (m.isMesh) m.geometry?.dispose(); // materials are shared, keep them
        if (m.isSprite) {
          (m.material as THREE.SpriteMaterial).map?.dispose();
          m.material.dispose();
        }
      });
    });
    this.tables.clear();

    defs.forEach((t) => this.tables.set(t.id, buildTable(t, this.M, this.scene)));
    this.setMarkers(this.lastMarkers);
    this.refreshSelection(); // [SCENE] the table groups are new
  }

  setMarkers(states: Record<number, MarkerState>) {
    this.lastMarkers = states;
    this.tables.forEach((t, id) => {
      const state = states[id];
      if (state) t.marker.draw(STATUS_COLORS[state], STATUS_LABEL[state]);
    });
  }

  setView(mode: ViewMode) {
    const plan = mode === 'plan';
    this.mode = mode;

    // Look at the middle of the area being framed (plan) or the room centre (3D).
    this.controls.target.set(ROOM.cx, 0, plan ? PLAN_CZ : 0);
    this.goal = plan ? this.planPosition() : HOME.clone();
    this.controls.enableRotate = !plan;

    // Unlock rotation while travelling; the straight-on lock is applied on arrival.
    this.controls.minAzimuthAngle = -Infinity;
    this.controls.maxAzimuthAngle = Infinity;
    if (plan) this.controls.autoRotate = false;
  }

  zoom(direction: 1 | -1) {
    this.camera.position.lerp(this.controls.target, 0.18 * direction);
  }

  reset() {
    this.controls.target.set(ROOM.cx, 0, 0);
    this.setView('3d');
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.removeGizmo(); // [SCENE]
    this.floorExtra?.dispose();
    this.objects.dispose();
    this.envMap?.dispose();
    if (this.selBox) this.selBox.dispose();
    this.controls.dispose();

    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((mt) => {
        (mt as THREE.MeshStandardMaterial).map?.dispose();
        mt.dispose();
      });
    });
    this.renderer.dispose();
  }

  // ---------- Internals ----------

  /** Camera position straight above PLAN_CZ, high enough to fit the whole area at the current aspect. */
  private planPosition() {
    const t = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const fitDepth = PLAN_HALF_D / t;
    const fitWidth = PLAN_HALF_W / (t * this.camera.aspect);
    const height = Math.max(fitDepth, fitWidth) * PLAN_MARGIN;

    // Small deliberate z offset: the camera sits on the +z side of the target, which is azimuth 0.
    // Rotate it around the target if a different PLAN_AZIMUTH is chosen.
    const offset = new THREE.Vector3(0, 0, 0.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), PLAN_AZIMUTH);
    return new THREE.Vector3(ROOM.cx + offset.x, height, PLAN_CZ + offset.z);
  }

  private resize = () => {
    const el = this.canvas.parentElement ?? this.canvas;
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    // Refit the floor plan when the canvas changes size (fullscreen, phone rotation).
    if (this.mode === 'plan') this.goal = this.planPosition();
  };

  private onPointerDown = (e: PointerEvent) => {
    this.down = [e.clientX, e.clientY];
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.gizmoBusy) {
      this.down = null;
      return;
    }
    if (!this.down) return;
    const [dx, dy] = this.down;
    this.down = null;
    if (Math.hypot(e.clientX - dx, e.clientY - dy) > 5) return; // it was a drag, not a click

    const r = this.canvas.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // [SCENE] In edit mode a click selects whatever is nearest: a decor object, a built-in part or a table.
    if (this.editMode) {
      const roots = [...this.objects.pickables(), ...this.parts.values(), ...[...this.tables.values()].map((t) => t.group)];
      let found: EditSelection = null;
      for (const h of this.raycaster.intersectObjects(roots, true)) {
        found = this.selectionFor(h.object);
        if (found) break;
      }
      this.callbacks.onEditPick?.(found);
      return;
    }

    const groups = [...this.tables.values()].map((t) => t.group);
    const hit = this.raycaster.intersectObjects(groups, true).find((h) => h.object.userData.tid !== undefined);
    this.callbacks.onPick(hit ? (hit.object.userData.tid as number) : null);
  };

  private loop = () => {
    this.frame = requestAnimationFrame(this.loop);

    if (this.goal) {
      this.camera.position.lerp(this.goal, 0.08);
      if (this.camera.position.distanceTo(this.goal) < 0.05) {
        // Snap exactly, so no leftover offset decides the angle.
        this.camera.position.copy(this.goal);
        this.goal = null;
        if (this.mode === 'plan') {
          // Lock the azimuth: room edges line up with the screen edges.
          this.controls.minAzimuthAngle = PLAN_AZIMUTH;
          this.controls.maxAzimuthAngle = PLAN_AZIMUTH;
        }
      }
    }

    this.controls.update();
    if (this.selBox) this.updateSelectionBox(); // [SCENE] keeps the outline on the thing while it moves
    this.callbacks.onAzimuth((-this.controls.getAzimuthalAngle() * 180) / Math.PI + 180);
    this.renderer.render(this.scene, this.camera);
  };
}