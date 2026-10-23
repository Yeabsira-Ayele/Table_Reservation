import type { Range } from '@/components/booking/TimeRangePicker';

/** Same URL the booking page uses, so both always agree. */
export const availabilityPath = (r: Range, partySize?: number): string =>
  `/tables/availability?${new URLSearchParams({
    date: r.date,
    start_time: r.from,
    end_time: r.to,
    ...(partySize ? { party_size: String(partySize) } : {}),
  })}`;