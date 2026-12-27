'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { LoadingStatus } from '@/components/ui/loading';
import { useUnitInteraction, type UnitStates } from '@/hooks/useUnitInteraction';
import { useCatalog } from '@/providers/CatalogProvider';
import { useLiveLayout } from '@/hooks/useLiveLayout';
import type { Catalog, LayoutDocument } from '@/types/table';
import { layoutStructureKey } from '@/lib/layoutApi';
import {
  buildUnifiedLayout,
  findInteractiveItem,
  findLayoutItem,
  updateUnifiedLayoutInteraction,
  updateAvailabilityLabelSizes,
} from '@/three/UnifiedLayout';
import { preloadLayoutComponents } from '@/three/componentRegistry';
import { disposeModelResources } from '@/three/disposeModelResources';
import { applyRestaurantLighting } from '@/three/lighting';
import {
  createRestaurantCameraViewController,
  type RestaurantCameraViewController,
  type RestaurantViewMode,
} from '@/three/cameraView';
import type { BookingPeopleLayer } from '@/three/BookingPeopleLayer';

interface UnifiedLayoutRendererProps {
  layout: LayoutDocument;
  catalog: Catalog;
  className?: string;
  canvasHost?: HTMLElement | null;
  active?: boolean;
  interactiveUnits?: boolean;
  unitStates?: UnitStates;
  availabilityPending?: boolean;
  selectedUnitIds?: string[];
  seatedGuestCounts?: Readonly<Record<string, number>>;
  viewMode?: RestaurantViewMode;
  emptyStateText?: string;
  onUnitClick?: (itemId: string) => void;
  onItemClick?: (itemId: string) => void;
  onItemPositionChange?: (itemId: string, posX: number, posZ: number) => void;
  onBookingPeopleError?: (error: string | null) => void;
  onRendererError?: (error: string | null) => void;
  onFirstFrameRendered?: () => void;
}

export function UnifiedLayoutRenderer({
  layout,
  catalog,
  className,
  canvasHost,
  active = true,
  interactiveUnits = false,
  unitStates,
  availabilityPending = false,
  selectedUnitIds = [],
  seatedGuestCounts,
  viewMode = '3d',
  emptyStateText = 'No published floor plan.',
  onUnitClick,
  onItemClick,
  onItemPositionChange,
  onBookingPeopleError,
  onRendererError,
  onFirstFrameRendered,
}: UnifiedLayoutRendererProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const interactions = useUnitInteraction(layout.items, unitStates, availabilityPending);
  const itemById = useMemo(() => new Map(layout.items.map((item) => [item.id, item])), [layout.items]);
  const latestPropsRef = useRef({
    layout,
    catalog,
    canvasHost,
    active,
    interactiveUnits,
    availabilityPending,
    selectedUnitIds,
    seatedGuestCounts,
    viewMode,
    onUnitClick,
    onItemClick,
    onItemPositionChange,
    onBookingPeopleError,
    onRendererError,
    onFirstFrameRendered,
    stateFor: interactions.stateFor,
    interactiveIds: interactions.interactiveIds,
  });
  const layoutGroupRef = useRef<THREE.Group | null>(null);
  const labelsRef = useRef<THREE.Sprite[]>([]);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const cameraViewControllerRef = useRef<RestaurantCameraViewController | null>(null);
  const scheduleRenderRef = useRef<() => void>(() => {});
  const cancelRenderRef = useRef<() => void>(() => {});
  const cancelInputRef = useRef<() => void>(() => {});
  const syncInputRef = useRef<() => void>(() => {});
  const syncBookingLayerRef = useRef<(counts: Readonly<Record<string, number>> | undefined) => void>(() => {});
  const sceneLayoutKey = useMemo(() => layoutStructureKey(layout), [layout]);

  useEffect(() => {
    latestPropsRef.current = {
      layout,
      catalog,
      canvasHost,
      active,
      interactiveUnits,
      availabilityPending,
      selectedUnitIds,
      seatedGuestCounts,
      viewMode,
      onUnitClick,
      onItemClick,
      onItemPositionChange,
      onBookingPeopleError,
      onRendererError,
      onFirstFrameRendered,
      stateFor: interactions.stateFor,
      interactiveIds: interactions.interactiveIds,
    };
  });

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.className = 'block h-full w-full';
    canvas.setAttribute('aria-label', 'Interactive 3D restaurant layout');
    canvasRef.current = canvas;
    const current = latestPropsRef.current;
    const room = current.layout.room;
    if (!room) {
      canvasRef.current = null;
      return;
    }

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);
    cameraRef.current = camera;
    const maxDimension = Math.max(room.floorWidth, room.floorDepth);
    camera.position.set(maxDimension * 0.9, maxDimension * 0.85, maxDimension * 1.15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    const maxPixelRatio = window.innerWidth <= 768 ? 1.5 : 1.75;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const cleanupLighting = applyRestaurantLighting(scene, renderer, room);

    const controls = new OrbitControls(camera, canvas);
    controls.enabled = false;
    canvas.style.pointerEvents = 'none';
    controls.target.set(0, 0, 0);
    controls.enableDamping = false;
    const onWheel = (event: WheelEvent) => {
      if (latestPropsRef.current.active && visible && !document.hidden) event.stopImmediatePropagation();
    };
    canvas.addEventListener('wheel', onWheel, { capture: true, passive: true });
    const defaultMaxPolarAngle = Math.PI / 2.05;
    controls.maxPolarAngle = defaultMaxPolarAngle;

    const cameraViewController = createRestaurantCameraViewController(
      camera,
      controls,
      room,
      () => latestPropsRef.current.layout.items,
      defaultMaxPolarAngle,
      () => {
        updateAvailabilityLabelSizes(labelsRef.current, camera, canvas.clientHeight);
        scheduleRenderRef.current();
      },
    );
    cameraViewControllerRef.current = cameraViewController;
    if (current.viewMode === 'top') cameraViewController.setViewMode('top');

    let layoutGroup: THREE.Group | null = null;
    let layoutBuildPending = false;
    const buildLayout = () => {
      const props = latestPropsRef.current;
      const roomValue = props.layout.room;
      if (!roomValue) throw new Error('Cannot render a layout without a room.');
      return buildUnifiedLayout({ ...props.layout, room: roomValue }, props.catalog, { renderer });
    };
    const ensureLayout = () => {
      if (layoutGroup || layoutBuildPending || disposed) return;
      layoutBuildPending = true;
      void preloadLayoutComponents(
        latestPropsRef.current.layout,
        latestPropsRef.current.catalog,
      ).then(() => {
        if (disposed || layoutGroup) return;
        layoutGroup = buildLayout();
        layoutGroupRef.current = layoutGroup;
        scene.add(layoutGroup);
        const props = latestPropsRef.current;
        const currentItems = new Map(props.layout.items.map((item) => [item.id, item]));
        labelsRef.current = updateUnifiedLayoutInteraction(
          layoutGroup,
          (itemId) => {
            const item = currentItems.get(itemId);
            return item ? props.stateFor(item) : 'unavailable';
          },
          props.interactiveIds,
          new Set(props.selectedUnitIds),
          props.interactiveUnits,
        );
        updateAvailabilityLabelSizes(labelsRef.current, camera, canvas.clientHeight);
        syncBookingPeople(props.seatedGuestCounts);
        updateShadowPolicy();
        props.onRendererError?.(null);
        scheduleRender();
      }).catch((cause: unknown) => {
        if (disposed) return;
        latestPropsRef.current.onRendererError?.(
          cause instanceof Error ? cause.message : 'Could not load the restaurant models.',
        );
      }).finally(() => {
        layoutBuildPending = false;
      });
    };

    let scheduleRender = () => {};
    let bookingPeopleLayer: BookingPeopleLayer | null = null;
    let bookingLayerImportPending = false;
    let disposed = false;
    const updateShadowPolicy = () => {
      const animated = typeof layoutGroup?.userData.updateAnimations === 'function' ||
        Boolean(bookingPeopleLayer?.hasPeople);
      renderer.shadowMap.autoUpdate = animated;
      renderer.shadowMap.needsUpdate = true;
    };
    const syncBookingPeople = (counts: Readonly<Record<string, number>> | undefined) => {
      if (counts === undefined) {
        if (bookingPeopleLayer) {
          scene.remove(bookingPeopleLayer.group);
          bookingPeopleLayer.dispose();
          bookingPeopleLayer = null;
        }
        updateShadowPolicy();
        latestPropsRef.current.onBookingPeopleError?.(null);
        scheduleRender();
        return;
      }
      if (!layoutGroup) return;
      if (bookingPeopleLayer) {
        bookingPeopleLayer.update(counts);
        updateShadowPolicy();
        scheduleRender();
        return;
      }
      if (!Object.values(counts).some((count) => Number.isFinite(count) && count > 0)) return;
      if (bookingLayerImportPending) return;
      bookingLayerImportPending = true;
      void import('@/three/BookingPeopleLayer')
        .then(({ BookingPeopleLayer: Layer }) => {
          bookingLayerImportPending = false;
          if (disposed) return;
          const props = latestPropsRef.current;
          const activeLayout = layoutGroupRef.current;
          if (props.seatedGuestCounts === undefined || !activeLayout) return;
          bookingPeopleLayer = new Layer(activeLayout);
          bookingPeopleLayer.update(props.seatedGuestCounts);
          scene.add(bookingPeopleLayer.group);
          updateShadowPolicy();
          props.onBookingPeopleError?.(null);
          scheduleRender();
        })
        .catch((cause: unknown) => {
          bookingLayerImportPending = false;
          if (disposed) return;
          const error = cause instanceof Error ? cause.message : 'Could not load seated guest models.';
          latestPropsRef.current.onBookingPeopleError?.(error);
        });
    };
    syncBookingLayerRef.current = syncBookingPeople;
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const maxPixelRatio = window.innerWidth <= 768 ? 1.5 : 1.75;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
      if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      cameraViewController.resize();
      updateAvailabilityLabelSizes(labelsRef.current, camera, height);
      scheduleRender();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    let frame = 0;
    let hasRenderedFrame = false;
    let previousFrameTime = performance.now();
    let visible = false;
    const syncInputAvailability = () => {
      const enabled = latestPropsRef.current.active && visible && !document.hidden;
      controls.enabled = enabled;
      canvas.style.pointerEvents = enabled ? '' : 'none';
      if (!enabled) cancelInputRef.current();
    };
    syncInputRef.current = syncInputAvailability;
    const cancelFrame = () => {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const render = (currentFrameTime: number) => {
      frame = 0;
      if (!latestPropsRef.current.active || !visible || document.hidden) return;
      const activeLayout = layoutGroupRef.current;
      const updateAnimations = activeLayout?.userData.updateAnimations;
      const deltaSeconds = Math.min((currentFrameTime - previousFrameTime) / 1000, 0.1);
      previousFrameTime = currentFrameTime;
      if (typeof updateAnimations === 'function') updateAnimations(deltaSeconds);
      bookingPeopleLayer?.updateAnimations(deltaSeconds);
      controls.update();
      renderer.render(scene, camera);
      if (!hasRenderedFrame) {
        hasRenderedFrame = true;
        latestPropsRef.current.onFirstFrameRendered?.();
      }
      if (typeof updateAnimations === 'function' || bookingPeopleLayer?.hasPeople) scheduleRender();
    };
    scheduleRender = () => {
      if (frame || !latestPropsRef.current.active || !visible || document.hidden) return;
      frame = requestAnimationFrame(render);
    };
    scheduleRenderRef.current = scheduleRender;
    cancelRenderRef.current = cancelFrame;
    const onControlChange = () => {
      if (!latestPropsRef.current.active || !visible || document.hidden) return;
      updateAvailabilityLabelSizes(labelsRef.current, camera, canvas.clientHeight);
      scheduleRender();
    };
    controls.addEventListener('change', onControlChange);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting) && latestPropsRef.current.active;
      syncInputAvailability();
      if (visible) {
        previousFrameTime = performance.now();
        ensureLayout();
        scheduleRender();
      } else {
        cancelFrame();
      }
    });
    visibilityObserver.observe(canvas);
    const onDocumentVisibilityChange = () => {
      syncInputAvailability();
      if (document.hidden) cancelFrame();
      else if (visible && latestPropsRef.current.active) {
        previousFrameTime = performance.now();
        scheduleRender();
      }
    };
    document.addEventListener('visibilitychange', onDocumentVisibilityChange);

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
      const props = latestPropsRef.current;
      if (!props.active || !visible || document.hidden) return;
      if ((!props.interactiveUnits || !props.onUnitClick) && !props.onItemClick) return;
      setPointer(event);
      const activeLayout = layoutGroupRef.current;
      if (!activeLayout) return;
      const hit = raycaster.intersectObject(activeLayout, true)[0]?.object;
      if (!hit) return;
      const itemId = props.onItemClick ? findLayoutItem(hit) : findInteractiveItem(hit);
      if (!itemId) return;
      props.onItemClick?.(itemId);
      if (props.interactiveUnits) props.onUnitClick?.(itemId);
    };
    const onPointerDown = (event: PointerEvent) => {
      const props = latestPropsRef.current;
      if (!props.active || !visible || document.hidden) return;
      if (!props.onItemPositionChange || event.button !== 0) return;
      setPointer(event);
      const activeLayout = layoutGroupRef.current;
      if (!activeLayout) return;
      const hit = raycaster.intersectObject(activeLayout, true)[0]?.object;
      if (!hit) return;
      const id = findLayoutItem(hit);
      const item = props.layout.items.find((candidate) => candidate.id === id);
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
      props.onItemClick?.(id);
      event.preventDefault();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!latestPropsRef.current.active || !visible || document.hidden || !drag) return;
      setPointer(event);
      const point = raycaster.ray.intersectPlane(floorPlane, floorPoint);
      if (!point) return;
      drag.group.position.x = point.x + drag.offsetX;
      drag.group.position.z = point.z + drag.offsetZ;
      renderer.shadowMap.needsUpdate = true;
      scheduleRender();
    };
    const finishDrag = (event: PointerEvent, commit: boolean) => {
      if (!drag) return;
      if (!latestPropsRef.current.active || !visible || document.hidden) {
        cancelInputRef.current();
        syncInputAvailability();
        return;
      }
      const finished = drag;
      drag = null;
      controls.enabled = true;
      if (!commit) {
        finished.group.position.set(finished.startX, finished.group.position.y, finished.startZ);
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
        scheduleRender();
        return;
      }
      latestPropsRef.current.onItemPositionChange?.(
        finished.id,
        finished.group.position.x,
        finished.group.position.z,
      );
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      scheduleRender();
    };
    const onPointerUp = (event: PointerEvent) => finishDrag(event, true);
    const onPointerCancel = (event: PointerEvent) => finishDrag(event, false);
    cancelInputRef.current = () => {
      if (!drag) return;
      drag.group.position.set(drag.startX, drag.group.position.y, drag.startZ);
      drag = null;
    };
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);

    scheduleRender();

    return () => {
      cancelFrame();
      observer.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', onDocumentVisibilityChange);
      controls.removeEventListener('change', onControlChange);
      canvas.removeEventListener('wheel', onWheel, true);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerCancel);
      controls.enabled = true;
      controls.dispose();
      cameraRef.current = null;
      cameraViewControllerRef.current = null;
      layoutGroupRef.current = null;
      labelsRef.current = [];
      scheduleRenderRef.current = () => {};
      cancelRenderRef.current = () => {};
      cancelInputRef.current = () => {};
      syncInputRef.current = () => {};
      syncBookingLayerRef.current = () => {};
      disposed = true;
      if (bookingPeopleLayer) {
        scene.remove(bookingPeopleLayer.group);
        bookingPeopleLayer.dispose();
      }
      if (layoutGroup) {
        scene.remove(layoutGroup);
        disposeModelResources(layoutGroup);
      }
      cleanupLighting();
      renderer.dispose();
      canvas.remove();
      canvasRef.current = null;
    };
  }, [catalog, sceneLayoutKey]);

  useEffect(() => {
    syncInputRef.current();
    if (active) {
      scheduleRenderRef.current();
    } else {
      cancelRenderRef.current();
      cancelInputRef.current();
    }
  }, [active]);

  useEffect(() => {
    cameraViewControllerRef.current?.setViewMode(viewMode);
  }, [viewMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvasHost === undefined ? rootRef.current : canvasHost;
    if (!canvas || !host) return;
    host.appendChild(canvas);
    return () => {
      if (canvas.parentElement === host) host.removeChild(canvas);
    };
  }, [canvasHost, catalog, sceneLayoutKey]);

  useEffect(() => {
    const activeLayout = layoutGroupRef.current;
    const current = latestPropsRef.current;
    if (!activeLayout) return;
    labelsRef.current = updateUnifiedLayoutInteraction(
      activeLayout,
      (itemId) => {
        const item = itemById.get(itemId);
        return item ? current.stateFor(item) : 'unavailable';
      },
      current.interactiveIds,
      new Set(current.selectedUnitIds),
      current.interactiveUnits,
    );
    const activeCamera = cameraRef.current;
    const activeCanvas = canvasRef.current;
    if (activeCamera && activeCanvas) {
      updateAvailabilityLabelSizes(labelsRef.current, activeCamera, activeCanvas.clientHeight);
    }
    scheduleRenderRef.current();
  }, [interactiveUnits, interactions.interactiveIds, interactions.stateFor, itemById, selectedUnitIds]);

  useEffect(() => {
    syncBookingLayerRef.current(seatedGuestCounts);
  }, [seatedGuestCounts]);

  return (
    <div ref={rootRef} className={`relative h-full w-full ${className ?? ''}`}>
      {!layout.room && <div className="grid h-full place-items-center" role="status">{emptyStateText}</div>}
    </div>
  );
}

interface UnifiedLayoutViewerProps {
  className?: string;
  canvasHost?: HTMLElement | null;
  active?: boolean;
  interactiveUnits?: boolean;
  unitStates?: UnitStates;
  availabilityPending?: boolean;
  selectedUnitIds?: string[];
  seatedGuestCounts?: Readonly<Record<string, number>>;
  viewMode?: RestaurantViewMode;
  emptyStateText?: string;
  onUnitClick?: (itemId: string) => void;
  onItemClick?: (itemId: string) => void;
  onItemPositionChange?: (itemId: string, posX: number, posZ: number) => void;
  onBookingPeopleError?: (error: string | null) => void;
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
          canvasHost={props.canvasHost}
          active={props.active}
          interactiveUnits={props.interactiveUnits}
          unitStates={props.unitStates}
          availabilityPending={props.availabilityPending}
          selectedUnitIds={props.selectedUnitIds}
          seatedGuestCounts={props.seatedGuestCounts}
          viewMode={props.viewMode}
          emptyStateText={props.emptyStateText}
          onUnitClick={props.onUnitClick}
          onBookingPeopleError={props.onBookingPeopleError}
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
