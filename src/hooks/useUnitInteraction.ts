'use client';

import { useCallback, useMemo } from 'react';
import { BOOKABLE_CATEGORIES, type Item } from '@/types/table';
import type { UnitState } from '@/three/models/buildCatalogModel';

export type UnitStates = Readonly<Record<string, UnitState>>;
const EMPTY_STATES: UnitStates = {};

export function useUnitInteraction(items: Item[], states: UnitStates = EMPTY_STATES) {
  const interactiveIds = useMemo(
    () => new Set(items
      .filter((item) => BOOKABLE_CATEGORIES.some((category) => category === item.category))
      .map((item) => item.id)),
    [items],
  );
  const stateFor = useCallback((item: Item): UnitState => {
    if (item.status === 'UNAVAILABLE') return 'unavailable';
    return states[item.id] ?? 'available';
  }, [states]);
  return { interactiveIds, stateFor };
}
