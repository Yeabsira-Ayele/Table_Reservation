import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
// [ROOM CHANGE 1] new import
import { ROOM } from '@/lib/threeLib/room';
import { STATUS_COLORS, STATUS_LABEL } from '@/lib/threeLib/tables';
import type { MarkerState, TableDef, ViewMode } from '@/lib/types';
import { buildEnvironment } from './environments/index';
import { buildTable, type BuiltTable } from './furniture';
import { createMaterials, type Materials } from './materials';

export interface EngineCallbacks {
  /** Called with a table id, or null when the empty scene is clicked. */
  onPick: (id: number | null) => void;
  /** Called every frame with the compass needle rotation in degrees. */
  onAzimuth: (deg: number) => void;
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
    const key = JSON.stringify(defs);
    if (key === this.layoutKey) return;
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
    if (!this.down) return;
    const [dx, dy] = this.down;
    this.down = null;
    if (Math.hypot(e.clientX - dx, e.clientY - dy) > 5) return; // it was a drag, not a click

    const r = this.canvas.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);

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
    this.callbacks.onAzimuth((-this.controls.getAzimuthalAngle() * 180) / Math.PI + 180);
    this.renderer.render(this.scene, this.camera);
  };
}