export type BookingMode = 'SOLO' | 'GROUP';
export const MAX_ITEMS = 10;
export const MAX_GUESTS = 30;
export type BookingFields = {
  first_name: string;
  last_name: string;
  phone_number: string;
  email: string;
  special_requests: string;
  guests: string;
};
export type BookingErrors = Partial<Record<keyof BookingFields, string>>;

const PHONE = /^\+?[0-9]{7,15}$/;
const EMAIL = /^\S+@\S+\.\S+$/;

export function isValidPhoneNumber(value: string): boolean {
  return PHONE.test(value.trim());
}

export function isValidEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

export function validateBooking(
  fields: BookingFields,
  mode: BookingMode,
  selectedCount: number,
  capacity: number,
): BookingErrors {
  const partySize = Number(fields.guests);
  const partyOk = Number.isInteger(partySize) && partySize >= 1 && partySize <= MAX_GUESTS;
  const errors: BookingErrors = {};
  if (!fields.first_name.trim() || fields.first_name.trim().length > 50) errors.first_name = 'Enter a first name up to 50 characters.';
  if (!fields.last_name.trim() || fields.last_name.trim().length > 50) errors.last_name = 'Enter a last name up to 50 characters.';
  if (!isValidPhoneNumber(fields.phone_number)) errors.phone_number = 'Use 7–15 digits, with an optional leading +.';
  if (fields.email.trim() && (fields.email.length > 100 || !isValidEmail(fields.email))) errors.email = 'Enter a valid email address up to 100 characters.';
  if (!partyOk) errors.guests = 'Enter a party size from 1 to 30.';
  if (mode === 'SOLO' && selectedCount !== 1) errors.guests = 'Choose exactly one table or seat for just me.';
  if (mode === 'GROUP' && selectedCount === 0) errors.guests = 'Choose one or more tables or seats for your group.';
  if (selectedCount > MAX_ITEMS) errors.guests = `Choose no more than ${MAX_ITEMS} bookable units.`;
  if (selectedCount > 0 && partyOk && partySize > capacity) {
    errors.guests = `The selected units seat ${capacity} guests. Choose more units or reduce the party size.`;
  }
  if (fields.special_requests.length > 500) errors.special_requests = 'Special requests must be 500 characters or fewer.';
  return errors;
}
