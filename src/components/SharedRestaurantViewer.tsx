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
import { usePathname } from "next/navigation";
import { Box, LayoutGrid } from "lucide-react";
import { LoadingStatus } from "@/components/ui/loading";
import { Button } from "@/components/ui/button";
import { useLiveLayout } from "@/hooks/useLiveLayout";
import { useCatalog } from "@/providers/CatalogProvider";
import { layoutStructureKey, layoutStructuresEqual } from "@/lib/layoutApi";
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
  pathname: string;
}

interface SharedViewerContextValue {
  registerSlot: (
    id: string,
    host: HTMLDivElement,
    options: SharedRestaurantViewerOptions,
    pathname: string,
  ) => void;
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
  const pathname = usePathname();
  const { catalog, error: catalogError, loading: catalogLoading, retry: retryCatalog } = useCatalog();
  const { layout, error: layoutError, loading: layoutLoading, reload, refresh } = useLiveLayout();
  const [slots, setSlots] = useState<Map<string, ActiveSlot>>(() => new Map());
  const [peopleError, setPeopleError] = useState<string | null>(null);
  const [rendererRequested, setRendererRequested] = useState(false);
  const [rendererRetryCount, setRendererRetryCount] = useState(0);
  const [renderedScene, setRenderedScene] = useState<{ catalog: Catalog; layout: LayoutDocument } | null>(null);
  const [Renderer, setRenderer] = useState<LayoutRenderer | null>(null);
  const [rendererError, setRendererError] = useState<string | null>(null);
  const sceneLayoutKey = useMemo(() => layout ? layoutStructureKey(layout) : null, [layout]);
  const layoutRef = useRef(layout);
  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);
  const sceneRendered = Boolean(
    renderedScene &&
    renderedScene.catalog === catalog &&
    layout &&
    layoutStructuresEqual(renderedScene.layout, layout),
  );
  const hasActivatedSlotRef = useRef(false);

  const registerSlot = useCallback((
    id: string,
    host: HTMLDivElement,
    options: SharedRestaurantViewerOptions,
    slotPathname: string,
  ) => setSlots((current) => {
    const next = new Map(current);
    next.set(id, { id, host, options, pathname: slotPathname });
    return next;
  }), []);
  const updateSlot = useCallback((id: string, options: SharedRestaurantViewerOptions) => {
    setSlots((current) => {
      const slot = current.get(id);
      if (!slot || slot.options === options) return current;
      const next = new Map(current);
      next.set(id, { ...slot, options });
      return next;
    });
  }, []);
  const unregisterSlot = useCallback((id: string) => {
    setSlots((current) => {
      if (!current.has(id)) return current;
      const next = new Map(current);
      next.delete(id);
      return next;
    });
  }, []);
  const activeSlot = [...slots.values()].find((slot) => slot.pathname === pathname) ?? null;
  const activeSlotId = activeSlot?.id;
  const startRenderer = useCallback(() => {
    setRenderedScene(null);
    setRendererError(null);
    setRendererRequested(true);
  }, []);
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
    if (!activeSlotId) return;
    if (hasActivatedSlotRef.current) void refresh();
    hasActivatedSlotRef.current = true;
  }, [activeSlotId, refresh]);

  useEffect(() => {
    const sceneLayout = layoutRef.current;
    if (!catalog || !sceneLayout?.room) return;

    let active = true;
    void import("@/three/componentRegistry")
      .then(({ preloadLayoutComponents }) => preloadLayoutComponents(sceneLayout, catalog))
      .catch((cause: unknown) => {
        if (!active) return;
        console.warn(
          "Could not preload restaurant models; they will be retried when the viewer is requested.",
          cause,
        );
      });

    return () => {
      active = false;
    };
  }, [catalog, sceneLayoutKey]);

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
          key={rendererRetryCount}
          layout={layout}
          catalog={catalog}
          canvasHost={activeSlot?.host ?? null}
          active={Boolean(activeSlot)}
          interactiveUnits={activeSlot?.options.interactiveUnits}
          unitStates={activeSlot?.options.unitStates}
          availabilityPending={activeSlot?.options.availabilityPending}
          selectedUnitIds={activeSlot?.options.selectedUnitIds}
          seatedGuestCounts={activeSlot?.options.seatedGuestCounts}
          viewMode={activeSlot?.options.viewMode ?? "3d"}
          emptyStateText={activeSlot?.options.emptyStateText ?? "No published floor plan."}
          onUnitClick={activeSlot?.options.onUnitClick}
          onBookingPeopleError={setPeopleError}
          onRendererError={setRendererError}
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
  const sceneReady = sceneRendered || Boolean(
    error || rendererError || (!loading && layout && !layout.room),
  );

  const id = useId();
  const pathname = usePathname();
  const [viewMode, setViewMode] = useState<RestaurantViewMode>("3d");
  const hostRef = useRef<HTMLDivElement>(null);
  const slotPathnameRef = useRef(pathname);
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
    registerSlot(id, host, latestOptionsRef.current, slotPathnameRef.current);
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
    <div
      ref={hostRef}
      data-page-loader-scene
      data-page-loader-scene-ready={sceneReady ? "true" : "false"}
      className={`relative h-full w-full ${className ?? ""}`}
    >
      {loading && (!catalog || !layout) && (
        <div className="absolute inset-0 grid place-items-center">
          <LoadingStatus label="Loading restaurant layout" />
        </div>
      )}
      {layout && !layout.room && (
        <div className="absolute inset-0 grid place-items-center" role="status">{emptyStateText}</div>
      )}
      {error && (
        <div
          role="alert"
          className={sceneRendered
            ? "absolute bottom-2 left-2 right-2 z-30 rounded bg-background/90 p-2 text-center text-sm"
            : "absolute inset-0 grid place-items-center bg-background/80 p-6 text-center"}
        >
          <p>{error}</p>
          <button type="button" className="mt-3 underline" onClick={retry}>Try again</button>
        </div>
      )}
      <PremiumViewerLoadingOverlay
        visible={Boolean(
          rendererRequested && !sceneRendered && !rendererError && !error && layout?.room,
        )}
      />
      {rendererRequested && rendererError && (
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

function PremiumViewerLoadingOverlay({ visible }: { visible: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading 3D restaurant"
      aria-busy={visible}
      aria-hidden={!visible}
      style={{ transitionDelay: visible ? "180ms" : "0ms" }}
      className={`pointer-events-none absolute inset-0 z-10 grid place-items-center overflow-hidden bg-[#11100e]/95 px-5 backdrop-blur-sm transition-opacity duration-300 will-change-[opacity] ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(180,132,43,0.16),transparent_68%)]"
      />
      <div className="relative w-full max-w-md text-center">
        <div aria-hidden="true" className="mb-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-300/35 to-amber-300/75" />
          <span className="grid size-11 place-items-center rounded-full border border-amber-300/40 bg-amber-300/5 shadow-[0_0_24px_rgba(245,158,11,0.14)]">
            <span className={`size-5 rounded-full border-2 border-amber-100/20 border-r-amber-300/80 border-t-amber-200 motion-reduce:animate-none ${visible ? "animate-spin" : "opacity-0"}`} />
          </span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-300/35 to-amber-300/75" />
        </div>

        <p className="text-base font-medium tracking-wide text-foreground sm:text-lg">
          Loading <span className="font-semibold text-amber-300">3D</span> Restaurant...
        </p>
        <p className="mt-1 text-xs tracking-wide text-muted-foreground sm:text-sm">
          Preparing the interactive dining room
        </p>

        <div
          role="progressbar"
          aria-label="Loading 3D restaurant"
          className="mt-6 h-2 overflow-hidden rounded-full border border-amber-300/30 bg-black/35 shadow-[inset_0_1px_3px_rgba(0,0,0,0.7)]"
        >
          <div className={`h-full w-1/3 rounded-full bg-gradient-to-r from-amber-600 via-amber-200 to-yellow-300 shadow-[0_0_16px_rgba(245,190,75,0.75)] ${visible ? "restaurant-progress-segment" : "opacity-0"}`} />
        </div>
      </div>

      <style jsx>{`
        @keyframes restaurant-progress-sweep {
          from { transform: translateX(-120%); }
          to { transform: translateX(320%); }
        }

        .restaurant-progress-segment {
          animation: restaurant-progress-sweep 1.7s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .restaurant-progress-segment {
            width: 100%;
            animation: none;
            opacity: 0.65;
          }
        }
      `}</style>
    </div>
  );
}

