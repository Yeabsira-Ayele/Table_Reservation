import type { Range } from '@/components/booking/TimeRangePicker';

/**
 * 3D layout id (the `id` in lib/threeLib/tables.ts) -> backend `table_id`.
 *
 * The backend ids are still changing. When they are final, fill this in. Any layout id
 * that is not listed is assumed to have the SAME number in the backend.
 *
 *   1: 101,
 *   2: 102,
 *
 * Better long term: ask the backend to return a `layout_id` on each table, then this
 * file is not needed.
 */
export const LAYOUT_TO_BACKEND: Record<number, number> = {};

export const toBackendId = (layoutId: number): number => LAYOUT_TO_BACKEND[layoutId] ?? layoutId;

/** Same URL the booking page uses, so both always agree. */
export const availabilityPath = (r: Range): string =>
  `/tables/availability?${new URLSearchParams({ date: r.date, start_time: r.from, end_time: r.to })}`;