import type { CreatedBooking } from './reservationsApi';

const STORAGE_KEY = 'restaurant-booking-confirmation';
const MAX_AGE_MS = 15 * 60 * 1000;
const STORAGE_ERROR = '__booking_confirmation_storage_error__';

export type BookingConfirmationData = Pick<
  CreatedBooking,
  'id' | 'confirmationCode' | 'guestName' | 'partySize' | 'date' | 'startTime' | 'endTime' | 'items'
>;

interface StoredBooking {
  expiresAt: number;
  booking: BookingConfirmationData;
}

export function saveBookingConfirmation(booking: CreatedBooking): void {
  const data: BookingConfirmationData = {
    id: booking.id,
    confirmationCode: booking.confirmationCode,
    guestName: booking.guestName,
    partySize: booking.partySize,
    date: booking.date,
    startTime: booking.startTime,
    endTime: booking.endTime,
    items: booking.items,
  };
  const value: StoredBooking = { expiresAt: Date.now() + MAX_AGE_MS, booking: data };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  window.dispatchEvent(new Event('booking-confirmation-change'));
}

export function getBookingConfirmationSnapshot(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return STORAGE_ERROR;
  }
}

export function subscribeToBookingConfirmation(onChange: () => void): () => void {
  window.addEventListener('storage', onChange);
  window.addEventListener('booking-confirmation-change', onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('booking-confirmation-change', onChange);
  };
}

export function parseBookingConfirmation(serialized: string | null): BookingConfirmationData | null {
  if (serialized === STORAGE_ERROR) throw new Error('Booking confirmation storage is unavailable.');
  if (!serialized) return null;

  let value: unknown;
  try {
    value = JSON.parse(serialized);
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object') return null;

  const stored = value as Partial<StoredBooking>;
  if (
    typeof stored.expiresAt !== 'number' ||
    stored.expiresAt <= Date.now() ||
    !stored.booking ||
    typeof stored.booking.id !== 'string' ||
    typeof stored.booking.guestName !== 'string' ||
    typeof stored.booking.date !== 'string' ||
    typeof stored.booking.startTime !== 'string' ||
    typeof stored.booking.endTime !== 'string' ||
    typeof stored.booking.partySize !== 'number' ||
    !Array.isArray(stored.booking.items) ||
    !stored.booking.items.every((entry) =>
      entry !== null &&
      typeof entry === 'object' &&
      typeof entry.item?.id === 'string' &&
      typeof entry.item.name === 'string',
    )
  ) {
    return null;
  }
  return stored.booking;
}
