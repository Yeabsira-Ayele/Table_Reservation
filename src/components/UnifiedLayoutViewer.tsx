'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useUnitInteraction, type UnitStates } from '@/hooks/useUnitInteraction';
import { useCatalog } from '@/providers/CatalogProvider';
import { useLiveLayout } from '@/hooks/useLiveLayout';
import type { Catalog, LayoutDocument } from '@/types/table';
import { buildUnifiedLayout, findInteractiveItem } from '@/three/UnifiedLayout';

interface UnifiedLayoutRendererProps {
  layout: LayoutDocument;
  catalog: Catalog;
  className?: string;
  interactiveUnits?: boolean;
  unitStates?: UnitStates;
  onUnitClick?: (itemId: string) => void;
}

export function UnifiedLayoutRenderer({
  layout,
  catalog,
  className,
  interactiveUnits = false,
  unitStates,
  onUnitClick,
}: UnifiedLayoutRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const interactions = useUnitInteraction(layout.items, unitStates);

  useEffect(() => {
    const canvas = canvasRef.current;
    const room = layout.room;
    if (!canvas || !room) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#d7dbe0');
    scene.add(new THREE.HemisphereLight('#ffffff', '#77716a', 2));
    const keyLight = new THREE.DirectionalLight('#ffffff', 3);
    keyLight.position.set(room.floorWidth, room.wallHeight * 1.8, room.floorDepth);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);
    const maxDimension = Math.max(room.floorWidth, room.floorDepth);
    camera.position.set(maxDimension * 0.9, maxDimension * 0.85, maxDimension * 1.15);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2.05;

    const renderableLayout = { ...layout, room };
    const layoutGroup = buildUnifiedLayout(renderableLayout, catalog, {
      interactiveIds: interactiveUnits ? interactions.interactiveIds : undefined,
      stateFor: interactions.stateFor,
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
    const onClick = (event: MouseEvent) => {
      if (!interactiveUnits || !onUnitClick) return;
      const rect = canvas.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(layoutGroup, true)[0]?.object;
      const itemId = hit ? findInteractiveItem(hit) : null;
      if (itemId) onUnitClick(itemId);
    };
    canvas.addEventListener('click', onClick);

    let frame = 0;
    const render = () => {
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('click', onClick);
      controls.dispose();
      scene.remove(layoutGroup);
      layoutGroup.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((material) => material.dispose());
      });
      renderer.dispose();
    };
  }, [catalog, interactions.interactiveIds, interactions.stateFor, interactiveUnits, layout, onUnitClick]);

  return (
    <div className={`relative h-full w-full ${className ?? ''}`}>
      {layout.room
        ? <canvas ref={canvasRef} className="block h-full w-full" aria-label="Interactive 3D restaurant layout" />
        : <div className="grid h-full place-items-center" role="status">No published floor plan.</div>}
    </div>
  );
}

interface UnifiedLayoutViewerProps {
  className?: string;
  interactiveUnits?: boolean;
  unitStates?: UnitStates;
  onUnitClick?: (itemId: string) => void;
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
          onUnitClick={props.onUnitClick}
        />
      )}
      {loading && <div className="absolute inset-0 grid place-items-center bg-background/80">Loading restaurant layout…</div>}
      {error && (
        <div role="alert" className="absolute inset-0 grid place-items-center bg-background/90 p-6 text-center">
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
