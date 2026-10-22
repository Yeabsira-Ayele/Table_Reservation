import { ReservationStatus } from '@prisma/client';

// Statuses that hold a table. Must match the WHERE clause of the
// reservations_no_overlap exclusion constraint in the database.
export const LIVE_RESERVATION_STATUSES: ReservationStatus[] = [
  ReservationStatus.pending,
  ReservationStatus.confirmed,
  ReservationStatus.seated,
];