'use client';

import { useState } from 'react';
import { TABLES } from '@/lib/threeLib/tables';
import type { MarkerState, ViewMode } from '@/lib/types';
import Viewport from '@/components/Viewport';

// Show every table as "available". Change the states to match your data.
const markers: Record<number, MarkerState> = Object.fromEntries(
  TABLES.map((t) => [t.id, 'available']),
);

export default function RestaurantSection() {
  const [view, setView] = useState<ViewMode>('3d');

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Explore Our Restaurant
        </h2>
        <p className="mt-3 text-base opacity-70">
          Drag to look around, scroll to zoom, and click a table to see it.
        </p>
      </div>

      {/* The 3D view fills its parent, so this wrapper must have a height */}
      <div className="h-[70vh] min-h-[520px] w-full overflow-hidden bg-black shadow-xl">
        <Viewport
          view={view}
          markers={markers}
          onPick={(id) => console.log('table clicked:', id)}
          onResetView={() => setView('3d')}
          onViewChange={setView}
        />
      </div>
    </section>
  );
}