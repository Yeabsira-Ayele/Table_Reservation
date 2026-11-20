import * as THREE from 'three';
import type { Item, Room } from '@/types/table';

export type RestaurantViewMode = 'top' | '3d';

export interface RestaurantCameraControls {
  target: THREE.Vector3;
  enableRotate: boolean;
  maxPolarAngle: number;
  update(): void;
}

export interface RestaurantCameraViewController {
  setViewMode: (mode: RestaurantViewMode) => void;
  resize: () => void;
}

interface CameraPose {
  position: THREE.Vector3;
  up: THREE.Vector3;
  target: THREE.Vector3;
}

export function getTopViewCameraPosition(
  camera: THREE.PerspectiveCamera,
  room: Room,
  items: readonly Item[],
  aspect: number,
): THREE.Vector3 {
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1;
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const maxObjectHeight = items.reduce(
    (height, item) => Math.max(height, item.elevation + item.height),
    0,
  );
  const maxHeight = Math.max(room.wallHeight, maxObjectHeight);
  const visibleWidthDistance = (room.floorWidth * 1.15) / (2 * tanHalfFov * safeAspect);
  const visibleDepthDistance = (room.floorDepth * 1.15) / (2 * tanHalfFov);
  const viewDistance = Math.max(visibleWidthDistance, visibleDepthDistance);

  return new THREE.Vector3(0, maxHeight + viewDistance, 0);
}

export function configureTopViewCamera(
  camera: THREE.PerspectiveCamera,
  room: Room,
  items: readonly Item[],
  aspect: number,
): void {
  camera.up.set(0, 0, -1);
  camera.position.copy(getTopViewCameraPosition(camera, room, items, aspect));
  camera.lookAt(0, 0, 0);
}

export function createRestaurantCameraViewController(
  camera: THREE.PerspectiveCamera,
  controls: RestaurantCameraControls,
  room: Room,
  getItems: () => readonly Item[],
  defaultMaxPolarAngle: number,
  onChange: () => void,
): RestaurantCameraViewController {
  let activeViewMode: RestaurantViewMode = '3d';
  let last3dPose: CameraPose = {
    position: camera.position.clone(),
    up: camera.up.clone(),
    target: controls.target.clone(),
  };

  const fitTopView = () => {
    controls.target.set(0, 0, 0);
    configureTopViewCamera(camera, room, getItems(), camera.aspect);
    controls.update();
  };

  const setViewMode = (mode: RestaurantViewMode) => {
    if (mode === activeViewMode) return;
    if (mode === 'top') {
      last3dPose = {
        position: camera.position.clone(),
        up: camera.up.clone(),
        target: controls.target.clone(),
      };
      activeViewMode = mode;
      controls.maxPolarAngle = Math.PI / 2;
      controls.enableRotate = false;
      fitTopView();
    } else {
      activeViewMode = mode;
      camera.up.copy(last3dPose.up);
      controls.target.copy(last3dPose.target);
      controls.maxPolarAngle = defaultMaxPolarAngle;
      controls.enableRotate = true;
      camera.position.copy(last3dPose.position);
      controls.update();
    }
    onChange();
  };

  return {
    setViewMode,
    resize() {
      if (activeViewMode !== 'top') return;
      fitTopView();
      onChange();
    },
  };
}
