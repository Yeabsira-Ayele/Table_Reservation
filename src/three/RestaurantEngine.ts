import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
// [ROOM CHANGE 1] new import
import { ROOM } from '@/lib/threeLib/room';
import { STATUS_COLORS, STATUS_LABEL, TABLES } from '@/lib/threeLib/tables';
import type { MarkerState, ViewMode } from '@/lib/types';
import { buildEnvironment } from './environments/index';
import { buildTable, type BuiltTable } from './furniture';
import { createMaterials } from './materials';

export interface EngineCallbacks {
  /** Called with a table id, or null when the empty scene is clicked. */
  onPick: (id: number | null) => void;
  /** Called every frame with the compass needle rotation in degrees. */
  onAzimuth: (deg: number) => void;
}

// [ROOM CHANGE 2] camera positions follow the room centre (ROOM.cx)
const HOME = new THREE.Vector3(ROOM.cx + 13, 14, 15);
const PLAN = new THREE.Vector3(ROOM.cx, 26, 0.01);

export class RestaurantEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  private controls: OrbitControls;
  private tables = new Map<number, BuiltTable>();
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private goal: THREE.Vector3 | null = null;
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

    // this.scene.background = new THREE.Color(0x000000);

    this.scene.background = null;
this.renderer.setClearColor(0x000000, 0);

    this.camera.position.copy(HOME);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = false;
    // [ROOM CHANGE 3] orbit around the room centre (was 0, 0, 0)
    this.controls.target.set(ROOM.cx, 0, 0);
    this.controls.maxPolarAngle = 1.5;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 45;

    this.addLights();

    const M = createMaterials();
    buildEnvironment(this.scene, M);
    TABLES.forEach((t) => this.tables.set(t.id, buildTable(t, M, this.scene)));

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
    this.goal = null; // cancel any camera animation in progress
    const offset = this.camera.position.clone().sub(this.controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), (-deg * Math.PI) / 180);
    this.camera.position.copy(this.controls.target).add(offset);
  }

  setAutoRotate(on: boolean) {
    this.controls.autoRotate = on;
    this.controls.autoRotateSpeed = 1.5; // higher = faster
  }
  setMarkers(states: Record<number, MarkerState>) {
    this.tables.forEach((t, id) => {
      const state = states[id];
      if (state) t.marker.draw(STATUS_COLORS[state], STATUS_LABEL[state]);
    });
  }

  setView(mode: ViewMode) {
    const plan = mode === 'plan';
    this.goal = plan ? PLAN.clone() : HOME.clone();
    this.controls.enableRotate = !plan;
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

  private resize = () => {
    const el = this.canvas.parentElement ?? this.canvas;
    const { width, height } = el.getBoundingClientRect();
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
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
      if (this.camera.position.distanceTo(this.goal) < 0.05) this.goal = null;
    }
    this.controls.update();
    this.callbacks.onAzimuth((-this.controls.getAzimuthalAngle() * 180) / Math.PI + 180);
    this.renderer.render(this.scene, this.camera);
  };
}