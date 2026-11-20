"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Box, LayoutGrid } from "lucide-react";
import { LoadingStatus } from "@/components/ui/loading";
import { Button } from "@/components/ui/button";
import { useLiveLayout } from "@/hooks/useLiveLayout";
import { useCatalog } from "@/providers/CatalogProvider";
import type { UnitStates } from "@/hooks/useUnitInteraction";
import type { Catalog, LayoutDocument } from "@/types/table";
import type { RestaurantViewMode } from "@/three/cameraView";

type LayoutRenderer = typeof import("@/components/UnifiedLayoutViewer").UnifiedLayoutRenderer;

export interface SharedRestaurantViewerOptions {
  interactiveUnits?: boolean;
  unitStates?: UnitStates;
  availabilityPending?: boolean;
  selectedUnitIds?: string[];
  seatedGuestCounts?: Readonly<Record<string, number>>;
  viewMode?: RestaurantViewMode;
  emptyStateText?: string;
  onUnitClick?: (itemId: string) => void;
}

interface ActiveSlot {
  id: string;
  host: HTMLDivElement;
  options: SharedRestaurantViewerOptions;
}

interface SharedViewerContextValue {
  registerSlot: (id: string, host: HTMLDivElement, options: SharedRestaurantViewerOptions) => void;
  updateSlot: (id: string, options: SharedRestaurantViewerOptions) => void;
  unregisterSlot: (id: string) => void;
  startRenderer: () => void;
  rendererRequested: boolean;
  sceneRendered: boolean;
  rendererError: string | null;
  retryRenderer: () => void;
  catalog: Catalog | null;
  layout: LayoutDocument | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
  peopleError: string | null;
}

const SharedViewerContext = createContext<SharedViewerContextValue | null>(null);

export function SharedRestaurantViewerProvider({ children }: { children: ReactNode }) {
  const { catalog, error: catalogError, loading: catalogLoading, retry: retryCatalog } = useCatalog();
  const { layout, error: layoutError, loading: layoutLoading, reload } = useLiveLayout();
  const [activeSlot, setActiveSlot] = useState<ActiveSlot | null>(null);
  const [peopleError, setPeopleError] = useState<string | null>(null);
  const [rendererRequested, setRendererRequested] = useState(false);
  const [rendererRetryCount, setRendererRetryCount] = useState(0);
  const [renderedScene, setRenderedScene] = useState<{ catalog: Catalog; layout: LayoutDocument } | null>(null);
  const [Renderer, setRenderer] = useState<LayoutRenderer | null>(null);
  const [rendererError, setRendererError] = useState<string | null>(null);
  const sceneRendered = Boolean(
    renderedScene && renderedScene.catalog === catalog && renderedScene.layout === layout,
  );

  const registerSlot = useCallback((
    id: string,
    host: HTMLDivElement,
    options: SharedRestaurantViewerOptions,
  ) => setActiveSlot({ id, host, options }), []);
  const updateSlot = useCallback((id: string, options: SharedRestaurantViewerOptions) => {
    setActiveSlot((current) => current?.id === id ? { ...current, options } : current);
  }, []);
  const unregisterSlot = useCallback((id: string) => {
    setActiveSlot((current) => current?.id === id ? null : current);
  }, []);
  const startRenderer = useCallback(() => setRendererRequested(true), []);
  const retryRenderer = useCallback(() => {
    setRenderedScene(null);
    setRendererError(null);
    setRendererRetryCount((count) => count + 1);
  }, []);
  const markSceneRendered = useCallback(() => {
    if (catalog && layout) setRenderedScene({ catalog, layout });
  }, [catalog, layout]);
  const retry = useCallback(() => {
    if (catalogError) retryCatalog();
    if (layoutError) reload();
  }, [catalogError, layoutError, reload, retryCatalog]);

  useEffect(() => {
    if (!rendererRequested || Renderer) return;

    let active = true;
    void import("@/components/UnifiedLayoutViewer")
      .then((module) => {
        if (active) setRenderer(() => module.UnifiedLayoutRenderer);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setRendererError(cause instanceof Error ? cause.message : "Could not load the 3D restaurant viewer.");
      });

    return () => {
      active = false;
    };
  }, [rendererRequested, rendererRetryCount, Renderer]);

  const value = useMemo(() => ({
    registerSlot,
    updateSlot,
    unregisterSlot,
    startRenderer,
    rendererRequested,
    sceneRendered,
    rendererError,
    retryRenderer,
    catalog,
    layout,
    loading: catalogLoading || layoutLoading,
    error: catalogError ?? layoutError,
    retry,
    peopleError,
  }), [
    registerSlot,
    updateSlot,
    unregisterSlot,
    startRenderer,
    rendererRequested,
    sceneRendered,
    rendererError,
    retryRenderer,
    catalog,
    layout,
    catalogLoading,
    layoutLoading,
    catalogError,
    layoutError,
    retry,
    peopleError,
  ]);

  return (
    <SharedViewerContext.Provider value={value}>
      {children}
      {catalog && layout && Renderer && (
        <Renderer
          layout={layout}
          catalog={catalog}
          canvasHost={activeSlot?.host ?? null}
          interactiveUnits={activeSlot?.options.interactiveUnits}
          unitStates={activeSlot?.options.unitStates}
          availabilityPending={activeSlot?.options.availabilityPending}
          selectedUnitIds={activeSlot?.options.selectedUnitIds}
          seatedGuestCounts={activeSlot?.options.seatedGuestCounts}
          viewMode={activeSlot?.options.viewMode ?? "3d"}
          emptyStateText={activeSlot?.options.emptyStateText ?? "No published floor plan."}
          onUnitClick={activeSlot?.options.onUnitClick}
          onBookingPeopleError={setPeopleError}
          onFirstFrameRendered={markSceneRendered}
          className="hidden"
        />
      )}
    </SharedViewerContext.Provider>
  );
}

export function SharedRestaurantViewerSlot({
  className,
  interactiveUnits,
  unitStates,
  availabilityPending,
  selectedUnitIds,
  seatedGuestCounts,
  emptyStateText = "No published floor plan.",
  onUnitClick,
  enableViewModes = false,
}: SharedRestaurantViewerOptions & { className?: string; enableViewModes?: boolean }) {
  const context = useContext(SharedViewerContext);
  if (!context) throw new Error("SharedRestaurantViewerSlot must be used within SharedRestaurantViewerProvider.");
  const {
    registerSlot,
    updateSlot,
    unregisterSlot,
    startRenderer,
    rendererRequested,
    sceneRendered,
    rendererError,
    retryRenderer,
    catalog,
    loading,
    layout,
    error,
    retry,
    peopleError,
  } = context;

  const id = useId();
  const [viewMode, setViewMode] = useState<RestaurantViewMode>("3d");
  const hostRef = useRef<HTMLDivElement>(null);
  const options = useMemo(() => ({
    interactiveUnits,
    unitStates,
    availabilityPending,
    selectedUnitIds,
    seatedGuestCounts,
    viewMode,
    emptyStateText,
    onUnitClick,
  }), [
    interactiveUnits,
    unitStates,
    availabilityPending,
    selectedUnitIds,
    seatedGuestCounts,
    viewMode,
    emptyStateText,
    onUnitClick,
  ]);
  const latestOptionsRef = useRef(options);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    registerSlot(id, host, latestOptionsRef.current);
    return () => unregisterSlot(id);
  }, [registerSlot, unregisterSlot, id]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || rendererRequested || !layout?.room) return;
    if (typeof IntersectionObserver === "undefined") {
      startRenderer();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      startRenderer();
      observer.disconnect();
    }, { rootMargin: "200px" });
    observer.observe(host);
    return () => observer.disconnect();
  }, [layout?.room, rendererRequested, startRenderer]);

  useEffect(() => {
    latestOptionsRef.current = options;
    updateSlot(id, options);
  }, [id, options, updateSlot]);

  return (
    <div ref={hostRef} className={`relative h-full w-full ${className ?? ""}`}>
      {loading && (!catalog || !layout) && (
        <div className="absolute inset-0 grid place-items-center">
          <LoadingStatus label="Loading restaurant layout" />
        </div>
      )}
      {layout && !layout.room && (
        <div className="absolute inset-0 grid place-items-center" role="status">{emptyStateText}</div>
      )}
      {error && (
        <div role="alert" className="absolute inset-0 grid place-items-center bg-background/80 p-6 text-center">
          <div>
            <p>{error}</p>
            <button type="button" className="mt-3 underline" onClick={retry}>Try again</button>
          </div>
        </div>
      )}
      {rendererRequested && !sceneRendered && !rendererError && !loading && layout?.room && (
        <div className="absolute inset-0 grid place-items-center" role="status">
          <LoadingStatus label="Loading restaurant 3D view" />
        </div>
      )}
      {rendererError && (
        <div role="alert" className="absolute inset-0 grid place-items-center bg-background/80 p-6 text-center">
          <div>
            <p>The restaurant viewer could not be loaded. {rendererError}</p>
            <button type="button" className="mt-3 underline" onClick={retryRenderer}>Try again</button>
          </div>
        </div>
      )}
      {peopleError && (
        <p role="alert" className="absolute bottom-2 left-2 right-2 rounded bg-background/90 p-2 text-sm text-danger">
          Couldn&apos;t load seated guest models. {peopleError}
        </p>
      )}
      {enableViewModes && (
        <div role="group" aria-label="Restaurant view mode" className="pointer-events-none absolute right-3 top-3 z-20 flex rounded-xl border border-border bg-background/90 p-1 shadow-lg backdrop-blur">
          <Button
            type="button"
            size="sm"
            variant={viewMode === "top" ? "default" : "outline"}
            aria-pressed={viewMode === "top"}
            className="pointer-events-auto gap-1.5"
            onClick={() => setViewMode("top")}
          >
            <LayoutGrid aria-hidden="true" />
            Top View
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewMode === "3d" ? "default" : "outline"}
            aria-pressed={viewMode === "3d"}
            className="pointer-events-auto gap-1.5"
            onClick={() => setViewMode("3d")}
          >
            <Box aria-hidden="true" />
            3D View
          </Button>
        </div>
      )}
    </div>
  );
}

