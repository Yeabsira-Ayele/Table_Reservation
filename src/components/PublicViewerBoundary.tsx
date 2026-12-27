"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { SharedRestaurantViewerProvider } from "@/components/SharedRestaurantViewer";
import { CatalogProvider } from "@/providers/CatalogProvider";

export function PublicViewerBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const viewerRoute = pathname === "/" || pathname === "/book";
  const [hasOpenedViewer, setHasOpenedViewer] = useState(viewerRoute);
  if (viewerRoute && !hasOpenedViewer) setHasOpenedViewer(true);

  if (!viewerRoute && !hasOpenedViewer) return children;

  return (
    <CatalogProvider>
      <SharedRestaurantViewerProvider>{children}</SharedRestaurantViewerProvider>
    </CatalogProvider>
  );
}
