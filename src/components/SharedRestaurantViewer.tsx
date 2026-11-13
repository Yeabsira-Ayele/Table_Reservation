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
import { LoadingStatus } from "@/components/ui/loading";
import { useLiveLayout } from "@/hooks/useLiveLayout";
import { useCatalog } from "@/providers/CatalogProvider";
import { UnifiedLayoutRenderer } from "@/components/UnifiedLayoutViewer";
import type { UnitStates } from "@/hooks/useUnitInteraction";
import type { Catalog, LayoutDocument } from "@/types/table";

export interface SharedRestaurantViewerOptions {
  interactiveUnits?: boolean;
  unitStates?: UnitStates;
  availabilityPending?: boolean;
  selectedUnitIds?: string[];
  seatedGuestCounts?: Readonly<Record<string, number>>;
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
  const retry = useCallback(() => {
    if (catalogError) retryCatalog();
    if (layoutError) reload();
  }, [catalogError, layoutError, reload, retryCatalog]);

  const value = useMemo(() => ({
    registerSlot,
    updateSlot,
    unregisterSlot,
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
      {catalog && layout && (
        <UnifiedLayoutRenderer
          layout={layout}
          catalog={catalog}
          canvasHost={activeSlot?.host ?? null}
          interactiveUnits={activeSlot?.options.interactiveUnits}
          unitStates={activeSlot?.options.unitStates}
          availabilityPending={activeSlot?.options.availabilityPending}
          selectedUnitIds={activeSlot?.options.selectedUnitIds}
          seatedGuestCounts={activeSlot?.options.seatedGuestCounts}
          emptyStateText={activeSlot?.options.emptyStateText ?? "No published floor plan."}
          onUnitClick={activeSlot?.options.onUnitClick}
          onBookingPeopleError={setPeopleError}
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
}: SharedRestaurantViewerOptions & { className?: string }) {
  const context = useContext(SharedViewerContext);
  if (!context) throw new Error("SharedRestaurantViewerSlot must be used within SharedRestaurantViewerProvider.");
  const {
    registerSlot,
    updateSlot,
    unregisterSlot,
    catalog,
    loading,
    layout,
    error,
    retry,
    peopleError,
  } = context;

  const id = useId();
  const hostRef = useRef<HTMLDivElement>(null);
  const options = useMemo(() => ({
    interactiveUnits,
    unitStates,
    availabilityPending,
    selectedUnitIds,
    seatedGuestCounts,
    emptyStateText,
    onUnitClick,
  }), [
    interactiveUnits,
    unitStates,
    availabilityPending,
    selectedUnitIds,
    seatedGuestCounts,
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
      {peopleError && (
        <p role="alert" className="absolute bottom-2 left-2 right-2 rounded bg-background/90 p-2 text-sm text-danger">
          Couldn&apos;t load seated guest models. {peopleError}
        </p>
      )}
    </div>
  );
}

