"use client";

import { useEffect, useState } from "react";
import { PUBLIC_CACHE_INVALIDATION_PENDING_EVENT } from "@/lib/publicCacheTags";

export function PublicCacheInvalidationNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showNotice = () => setVisible(true);
    window.addEventListener(PUBLIC_CACHE_INVALIDATION_PENDING_EVENT, showNotice);
    return () => window.removeEventListener(PUBLIC_CACHE_INVALIDATION_PENDING_EVENT, showNotice);
  }, []);

  if (!visible) return null;

  return (
    <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning bg-warning/10 p-3 text-sm">
      <p>Your change was saved, but public pages may show the previous content for up to 60 seconds. Saving the change again will retry the refresh.</p>
      <button type="button" className="font-medium underline underline-offset-2" onClick={() => setVisible(false)}>
        Dismiss
      </button>
    </div>
  );
}
