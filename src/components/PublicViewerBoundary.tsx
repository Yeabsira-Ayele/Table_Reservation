"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SharedRestaurantViewerProvider } from "@/components/SharedRestaurantViewer";
import { CatalogProvider } from "@/providers/CatalogProvider";

export function PublicViewerBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname !== "/" && pathname !== "/book") return children;

  return (
    <CatalogProvider>
      <SharedRestaurantViewerProvider>{children}</SharedRestaurantViewerProvider>
    </CatalogProvider>
  );
}
