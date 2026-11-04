import { api } from './api';
import type { BookableCategory } from '@/types/table';

export type AvailabilityState = 'available' | 'reserved' | 'occupied' | 'too_small' | 'unavailable';

export interface AvailableUnit {
  id: string;
  category: BookableCategory;
  name: string;
  chairCount: number | null;
  parentId?: string | null;
  parentName?: string | null;
  parent?: { id: string; name: string } | null;
  booked_ranges: Array<{ start: string; end: string }>;
  state: AvailabilityState;
  available: boolean;
}

export interface AvailabilityQuery {
  date: string;
  start_time: string;
  end_time: string;
  party_size?: number;
}

export function bookingAvailabilityQuery(input: {
  mode: 'SOLO' | 'GROUP';
  partySize: number;
  date: string;
  start_time: string;
  end_time: string;
}): AvailabilityQuery {
  const partySize = input.mode === 'SOLO' &&
    Number.isInteger(input.partySize) &&
    input.partySize >= 1 &&
    input.partySize <= 20
    ? input.partySize
    : undefined;
  return {
    date: input.date,
    start_time: input.start_time,
    end_time: input.end_time,
    ...(partySize === undefined ? {} : { party_size: partySize }),
  };
}

export function availabilityQuery(input: {
  date: string;
  start_time: string;
  end_time: string;
  party_size?: number;
}): string {
  return new URLSearchParams({
    date: input.date,
    start_time: input.start_time,
    end_time: input.end_time,
    ...(input.party_size === undefined ? {} : { party_size: String(input.party_size) }),
  }).toString();
}

export function getAvailability(input: {
  date: string;
  start_time: string;
  end_time: string;
  party_size?: number;
}): Promise<AvailableUnit[]> {
  return api(`/tables/availability?${availabilityQuery(input)}`);
}
