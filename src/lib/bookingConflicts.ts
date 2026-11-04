import type { AvailableUnit } from './availabilityApi';

export function resolveBookingConflicts(
  selectedIds: string[],
  conflictingItemIds: string[] | undefined,
  conflictingItems: Array<{ id: string; name: string }> | undefined,
  units: AvailableUnit[],
): { conflictingIds: string[]; retainedIds: string[]; message: string } {
  const reportedIds = conflictingItemIds ??
    conflictingItems?.map((item) => item.id) ??
    [];
  const conflictingIds = selectedIds.filter((id) => reportedIds.includes(id));

  if (conflictingIds.length === 0) {
    return {
      conflictingIds: [],
      retainedIds: selectedIds,
      message: 'A table or seat was just taken. Please check the states and confirm again.',
    };
  }

  const names = conflictingIds.map((id) => units.find((unit) => unit.id === id)?.name ?? 'A selected unit');
  const unitList = names.join(', ');
  return {
    conflictingIds,
    retainedIds: selectedIds.filter((id) => !conflictingIds.includes(id)),
    message: `${unitList} ${names.length === 1 ? 'was' : 'were'} just taken. The rest of your selection is unchanged.`,
  };
}
