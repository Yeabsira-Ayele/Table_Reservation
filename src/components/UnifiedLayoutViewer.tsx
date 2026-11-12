'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LoadingStatus } from '@/components/ui/loading';
import { useUnitInteraction, type UnitStates } from '@/hooks/useUnitInteraction';
import { useCatalog } from '@/providers/CatalogProvider';
import { useLiveLayout } from '@/hooks/useLiveLayout';
import type { Catalog, LayoutDocument } from '@/types/table';
import {
  buildUnifiedLayout,
  findInteractiveItem,
  findLayoutItem,
  updateAvailabilityLabelSizes,
} from '@/three/UnifiedLayout';
import { disposeModelResources } from '@/three/disposeModelResources';
import { applyRestaurantLighting } from '@/three/lighting';

interface UnifiedLayoutRendererProps {
  layout: LayoutDocument;
  catalog: Catalog;
  className?: string;
  interactiveUnits?: boolean;
  unitStates?: UnitStates;
  selectedUnitIds?: string[];
  seatedGuestCounts?: Readonly<Record<string, number>>;
  emptyStateText?: string;
  onUnitClick?: (itemId: string) => void;
  onItemClick?: (itemId: string) => void;
  onItemPositionChange?: (itemId: string, posX: number, posZ: number) => void;
}

export function UnifiedLayoutRenderer({
  layout,
  catalog,
  className,
  interactiveUnits = false,
  unitStates,
  selectedUnitIds = [],
  seatedGuestCounts,
  emptyStateText = 'No published floor plan.',
  onUnitClick,
  onItemClick,
  onItemPositionChange,
}: UnifiedLayoutRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const interactions = useUnitInteraction(layout.items, unitStates);

  useEffect(() => {
    const canvas = canvasRef.current;
    const room = layout.room;
    if (!canvas || !room) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);
    const maxDimension = Math.max(room.floorWidth, room.floorDepth);
    camera.position.set(maxDimension * 0.9, maxDimension * 0.85, maxDimension * 1.15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const cleanupLighting = applyRestaurantLighting(scene, renderer, room);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2.05;

    const renderableLayout = { ...layout, room };
    const layoutGroup = buildUnifiedLayout(renderableLayout, catalog, {
      interactiveIds: interactiveUnits ? interactions.interactiveIds : undefined,
      selectedIds: new Set(selectedUnitIds),
      stateFor: interactions.stateFor,
      seatedGuestCounts,
      renderer,
    });
    const availabilityLabels: THREE.Sprite[] = [];
    layoutGroup.traverse((object) => {
      if (object instanceof THREE.Sprite && object.userData.aspectRatio) {
        availabilityLabels.push(object);
      }
    });
    scene.add(layoutGroup);

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const floorPoint = new THREE.Vector3();
    let drag: { id: string; group: THREE.Object3D; offsetX: number; offsetZ: number; startX: number; startZ: number } | null = null;
    const setPointer = (event: MouseEvent | PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
    };
    const onClick = (event: MouseEvent) => {
      if ((!interactiveUnits || !onUnitClick) && !onItemClick) return;
      setPointer(event);
      const hit = raycaster.intersectObject(layoutGroup, true)[0]?.object;
      if (!hit) return;
      const itemId = onItemClick ? findLayoutItem(hit) : findInteractiveItem(hit);
      if (!itemId) return;
      onItemClick?.(itemId);
      if (interactiveUnits) onUnitClick?.(itemId);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!onItemPositionChange || event.button !== 0) return;
      setPointer(event);
      const hit = raycaster.intersectObject(layoutGroup, true)[0]?.object;
      if (!hit) return;
      const id = findLayoutItem(hit);
      const item = layout.items.find((candidate) => candidate.id === id);
      if (!id || !item || item.parentId) return;
      let group: THREE.Object3D | null = hit;
      while (group && group.userData.itemId !== id) group = group.parent;
      const point = raycaster.ray.intersectPlane(floorPlane, floorPoint);
      if (!group || !point) return;
      drag = {
        id,
        group,
        offsetX: group.position.x - point.x,
        offsetZ: group.position.z - point.z,
        startX: group.position.x,
        startZ: group.position.z,
      };
      controls.enabled = false;
      canvas.setPointerCapture(event.pointerId);
      onItemClick?.(id);
      event.preventDefault();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!drag) return;
      setPointer(event);
      const point = raycaster.ray.intersectPlane(floorPlane, floorPoint);
      if (!point) return;
      drag.group.position.x = point.x + drag.offsetX;
      drag.group.position.z = point.z + drag.offsetZ;
    };
    const finishDrag = (event: PointerEvent, commit: boolean) => {
      if (!drag) return;
      const finished = drag;
      drag = null;
      controls.enabled = true;
      if (!commit) {
        finished.group.position.set(finished.startX, finished.group.position.y, finished.startZ);
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
        return;
      }
      onItemPositionChange?.(finished.id, finished.group.position.x, finished.group.position.z);
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    };
    const onPointerUp = (event: PointerEvent) => finishDrag(event, true);
    const onPointerCancel = (event: PointerEvent) => finishDrag(event, false);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);

    let frame = 0;
    let previousFrameTime = performance.now();
    const render = () => {
      const currentFrameTime = performance.now();
      const deltaSeconds = Math.min((currentFrameTime - previousFrameTime) / 1000, 0.1);
      previousFrameTime = currentFrameTime;
      if (typeof layoutGroup.userData.updateAnimations === 'function') {
        layoutGroup.userData.updateAnimations(deltaSeconds);
      }
      controls.update();
      updateAvailabilityLabelSizes(availabilityLabels, camera, canvas.clientHeight);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      controls.enabled = true;
      controls.dispose();
      scene.remove(layoutGroup);
      disposeModelResources(layoutGroup);
      cleanupLighting();
      renderer.dispose();
    };
  }, [catalog, interactions.interactiveIds, interactions.stateFor, interactiveUnits, layout, onItemClick, onItemPositionChange, onUnitClick, seatedGuestCounts, selectedUnitIds]);

  return (
    <div className={`relative h-full w-full ${className ?? ''}`}>
      {layout.room
        ? <canvas ref={canvasRef} className="block h-full w-full" aria-label="Interactive 3D restaurant layout" />
        : <div className="grid h-full place-items-center" role="status">{emptyStateText}</div>}
    </div>
  );
}

interface UnifiedLayoutViewerProps {
  className?: string;
  interactiveUnits?: boolean;
  unitStates?: UnitStates;
  selectedUnitIds?: string[];
  seatedGuestCounts?: Readonly<Record<string, number>>;
  emptyStateText?: string;
  onUnitClick?: (itemId: string) => void;
  onItemClick?: (itemId: string) => void;
  onItemPositionChange?: (itemId: string, posX: number, posZ: number) => void;
}

export default function UnifiedLayoutViewer(props: UnifiedLayoutViewerProps) {
  const { catalog, error: catalogError, loading: catalogLoading, retry: retryCatalog } = useCatalog();
  const { layout, error: layoutError, loading: layoutLoading, reload } = useLiveLayout();

  const loading = catalogLoading || layoutLoading;
  const error = catalogError ?? layoutError;
  return (
    <div className={`relative h-full w-full ${props.className ?? ''}`}>
      {catalog && layout && !error && (
        <UnifiedLayoutRenderer
          layout={layout}
          catalog={catalog}
          interactiveUnits={props.interactiveUnits}
          unitStates={props.unitStates}
          selectedUnitIds={props.selectedUnitIds}
          seatedGuestCounts={props.seatedGuestCounts}
          emptyStateText={props.emptyStateText}
          onUnitClick={props.onUnitClick}
        />
      )}
      {loading && <div className="absolute inset-0 grid place-items-center bg-transparent"><LoadingStatus label="Loading restaurant layout" /></div>}
      {error && (
        <div role="alert" className="absolute inset-0 grid place-items-center bg-transparent p-6 text-center">
          <div>
            <p>{error}</p>
            <button
              type="button"
              className="mt-3 underline"
              onClick={() => {
                if (catalogError) retryCatalog();
                if (layoutError) reload();
              }}
            >
              Try again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
