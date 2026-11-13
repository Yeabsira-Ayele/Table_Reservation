'use client';

import { useCallback, useMemo } from 'react';
import { BOOKABLE_CATEGORIES, type Item } from '@/types/table';
import type { UnitState } from '@/three/models/buildCatalogModel';

export type UnitStates = Readonly<Record<string, UnitState>>;
const EMPTY_STATES: UnitStates = {};

export function interactiveBookableIds(items: Item[], states: UnitStates): Set<string> {
  return new Set(items
    .filter((item) =>
      BOOKABLE_CATEGORIES.some((category) => category === item.category) &&
      item.status !== 'UNAVAILABLE' &&
      states[item.id] === 'available',
    )
    .map((item) => item.id));
}

export function unitStateFor(
  item: Pick<Item, 'id' | 'status'>,
  states: UnitStates,
  missingState: UnitState = 'unavailable',
): UnitState {
  if (item.status === 'UNAVAILABLE') return 'unavailable';
  return states[item.id] ?? missingState;
}

export function useUnitInteraction(items: Item[], states?: UnitStates, availabilityPending = false) {
  const resolvedStates = states ?? EMPTY_STATES;
  const missingState = states === undefined ? 'available' : 'unavailable';
  const interactiveIds = useMemo(() => new Set(items
    .filter((item) =>
      !availabilityPending &&
      BOOKABLE_CATEGORIES.some((category) => category === item.category) &&
      item.status !== 'UNAVAILABLE' &&
      unitStateFor(item, resolvedStates, missingState) === 'available',
    ).map((item) => item.id)), [availabilityPending, items, resolvedStates, missingState]);
  const stateFor = useCallback(
    (item: Item) => availabilityPending && item.status !== 'UNAVAILABLE'
      ? 'loading'
      : unitStateFor(item, resolvedStates, missingState),
    [availabilityPending, resolvedStates, missingState],
  );
  return { interactiveIds, stateFor };
}
