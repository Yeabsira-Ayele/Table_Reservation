import { api, apiUrl, ApiError } from './api';

export type HotelRole = 'owner' | 'admin' | 'staff';
export type HotelBookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | 'no_show';
export type HotelRoomStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'MAINTENANCE';

export interface HotelAmenity {
  id: string;
  name: string;
  icon: string | null;
  isActive: boolean;
}

export interface HotelRoomType {
  id: string;
  name: string;
  description: string | null;
  maxAdults: number;
  maxChildren: number;
  basePrice: string;
  coverImage: { id: string; url: string; sortOrder: number } | null;
  images?: { id: string; url: string; publicId?: string; sortOrder: number }[];
  amenities: HotelAmenity[];
  roomCount: number;
  hasImages: boolean;
}

export interface HotelRoom {
  id: string;
  roomNumber: string;
  floor: number | null;
  status: HotelRoomStatus;
  roomTypeId: string;
  roomType: { id: string; name: string; maxAdults?: number; maxChildren?: number; basePrice?: string };
}

export interface HotelRoomBlock {
  id: string;
  roomId: string;
  startDate: string;
  endDate: string;
  reason: string | null;
  room?: { roomNumber: string };
}

export interface HotelCalendarDay {
  date: string;
  state: "reserved" | "blocked" | "free";
  reservation?: {
    id: string;
    bookingReference: string;
    checkInDate: string;
    checkOutDate: string;
    status: HotelBookingStatus;
  };
  block?: { id: string; startDate: string; endDate: string; reason: string | null };
}

export interface HotelCalendar {
  month: string;
  dates: string[];
  rooms: (HotelRoom & {
    days: HotelCalendarDay[];
  })[];
}

export interface HotelArrivalDeparture {
  id: string;
  bookingReference: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  status: HotelBookingStatus;
  totalAmount: string | null;
  customer: { name: string; phone: string; email: string | null };
  rooms: { room: { id: string; roomNumber: string; floor: number | null } }[];
}

export interface HotelReservation {
  id: string;
  bookingReference: string;
  createdAt: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  status: HotelBookingStatus;
  totalAmount: string | null;
  specialRequests?: string | null;
  customer: { id: string; name: string; phone: string; email: string | null };
  rooms: {
    roomId: string;
    nightlyRate: string;
    room: { id: string; roomNumber: string; floor?: number | null; roomType: { id?: string; name: string } };
  }[];
  guests?: { guestId: string; isLeadGuest: boolean; guest: { id: string; name: string; phone: string; email: string | null } }[];
}

export interface HotelGuest {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  createdAt: string;
  hotelReservationCount: number;
}

export interface HotelGuestDetails {
  nationality: string | null;
  dateOfBirth: string | null;
  passportNumber: string | null;
  address: string | null;
}

export interface HotelGuestStay {
  id: string;
  bookingReference: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  status: HotelBookingStatus;
  totalAmount: string | null;
  rooms?: HotelReservation["rooms"];
}

export interface HotelDashboard {
  totalRooms: number;
  availableRooms: number;
  occupiedRooms: number;
  maintenanceRooms: number;
  todaysCheckIns: number;
  todaysCheckOuts: number;
  totalReservations: number;
  pendingReservations: number;
  cancelledReservations: number;
  topRoomTypes: { roomTypeId: string; name: string; count: number }[];
  trend: { date: string; count: number }[];
}

const queryString = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, String(value));
  });
  const result = search.toString();
  return result ? `?${result}` : '';
};

export const hotelApi = {
  getAmenities: (includeInactive = false) =>
    api<HotelAmenity[]>(`/admin/hotel/amenities${queryString({ includeInactive: includeInactive ? 'true' : undefined })}`),
  createAmenity: (body: { name: string; icon: string | null }) =>
    api<HotelAmenity>('/admin/hotel/amenities', { method: 'POST', body: JSON.stringify(body) }),
  updateAmenity: (id: string, body: Partial<Pick<HotelAmenity, 'name' | 'icon' | 'isActive'>>) =>
    api<HotelAmenity>(`/admin/hotel/amenities/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deactivateAmenity: (id: string) =>
    api<HotelAmenity>(`/admin/hotel/amenities/${id}`, { method: 'DELETE' }),

  getRoomTypes: () => api<HotelRoomType[]>('/admin/hotel/room-types'),
  getRoomType: (id: string) => api<HotelRoomType>(`/admin/hotel/room-types/${id}`),
  createRoomType: (body: { name: string; description: string | null; maxAdults: number; maxChildren: number; basePrice: number }) =>
    api<HotelRoomType>('/admin/hotel/room-types', { method: 'POST', body: JSON.stringify(body) }),
  updateRoomType: (id: string, body: { name: string; description: string | null; maxAdults: number; maxChildren: number; basePrice: number }) =>
    api<HotelRoomType>(`/admin/hotel/room-types/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  replaceRoomTypeAmenities: (id: string, amenityIds: string[]) =>
    api(`/admin/hotel/room-types/${id}/amenities`, { method: 'PUT', body: JSON.stringify({ amenityIds }) }),
  deleteRoomTypeImage: (roomTypeId: string, imageId: string) =>
    api(`/admin/hotel/room-types/${roomTypeId}/images/${imageId}`, { method: 'DELETE' }),
  reorderRoomTypeImages: (id: string, imageIds: string[]) =>
    api<NonNullable<HotelRoomType['images']>>(`/admin/hotel/room-types/${id}/images/reorder`, {
      method: 'PATCH',
      body: JSON.stringify({ imageIds }),
    }),

  getRooms: (params: { status?: HotelRoomStatus; floor?: number; roomTypeId?: string; skip?: number; take?: number } = {}) =>
    api<HotelRoom[]>(`/admin/hotel/rooms${queryString(params)}`),
  getRoom: (id: string) => api<HotelRoom & {
    roomType: Pick<HotelRoomType, 'id' | 'name' | 'maxAdults' | 'maxChildren' | 'amenities'>;
    upcomingReservations: Pick<HotelReservation, 'id' | 'bookingReference' | 'checkInDate' | 'checkOutDate' | 'adults' | 'children' | 'status' | 'customer'>[];
    blocks: { id: string; startDate: string; endDate: string; reason: string | null }[];
  }>(`/admin/hotel/rooms/${id}`),
  createRoom: (body: { roomNumber: string; roomTypeId: string; floor: number | null }) =>
    api<HotelRoom>('/admin/hotel/rooms', { method: 'POST', body: JSON.stringify(body) }),
  updateRoom: (id: string, body: { roomNumber: string; roomTypeId: string; floor: number | null }) =>
    api<HotelRoom>(`/admin/hotel/rooms/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  updateRoomStatus: (id: string, status: HotelRoomStatus) =>
    api<HotelRoom>(`/admin/hotel/rooms/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteRoom: (id: string) => api(`/admin/hotel/rooms/${id}`, { method: 'DELETE' }),

  getAvailableRooms: (checkIn: string, checkOut: string, roomTypeId?: string) =>
    api<HotelRoom[]>(`/admin/hotel/availability${queryString({ checkIn, checkOut, roomTypeId })}`),
  getCalendar: (month: string) =>
    api<HotelCalendar>(`/admin/hotel/availability/calendar${queryString({ month })}`),
  getArrivals: (date: string) =>
    api<HotelArrivalDeparture[]>(`/admin/hotel/availability/arrivals${queryString({ date })}`),
  getDepartures: (date: string) =>
    api<HotelArrivalDeparture[]>(`/admin/hotel/availability/departures${queryString({ date })}`),
  getRoomBlocks: (params: { roomId?: string; startDate?: string; endDate?: string } = {}) =>
    api<HotelRoomBlock[]>(`/admin/hotel/availability/blocks${queryString(params)}`),
  createRoomBlock: (body: { roomId: string; startDate: string; endDate: string; reason?: string | null }) =>
    api<HotelRoomBlock>('/admin/hotel/availability/blocks', { method: 'POST', body: JSON.stringify(body) }),
  deleteRoomBlock: (id: string) =>
    api(`/admin/hotel/availability/blocks/${id}`, { method: 'DELETE' }),
  getDashboard: (days = 30) => api<HotelDashboard>(`/admin/hotel/dashboard${queryString({ days })}`),
  getBookings: (params: {
    search?: string; status?: HotelBookingStatus; checkInFrom?: string; checkInTo?: string;
    checkOutFrom?: string; checkOutTo?: string; skip?: number; take?: number;
  } = {}) => api<HotelReservation[]>(`/admin/hotel/bookings${queryString(params)}`),
  getBooking: (id: string) => api<HotelReservation>(`/admin/hotel/bookings/${id}`),
  createBooking: (body: {
    customer: { phone: string; name: string; email?: string | null };
    checkInDate: string; checkOutDate: string; adults: number; children: number;
    roomIds: string[]; specialRequests?: string | null; status?: 'pending' | 'confirmed';
  }) => api<HotelReservation>('/admin/hotel/bookings', { method: 'POST', body: JSON.stringify(body) }),
  updateBooking: (id: string, body: {
    checkInDate: string; checkOutDate: string; adults: number; children: number;
    roomIds: string[]; specialRequests: string | null;
  }) => api<HotelReservation>(`/admin/hotel/bookings/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  setBookingGuests: (id: string, guests: { guestId: string; isLeadGuest: boolean }[]) =>
    api<HotelReservation>(`/admin/hotel/bookings/${id}/guests`, { method: 'PUT', body: JSON.stringify({ guests }) }),
  updateBookingStatus: (id: string, status: HotelBookingStatus) =>
    api<HotelReservation>(`/admin/hotel/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  bookingAction: (id: string, action: 'confirm' | 'cancel' | 'check-in' | 'check-out') =>
    api<HotelReservation>(`/admin/hotel/bookings/${id}/${action}`, { method: 'POST' }),

  getGuests: (params: { search?: string; skip?: number; take?: number } = {}) =>
    api<HotelGuest[]>(`/admin/hotel/guests${queryString(params)}`),
  getGuest: (id: string) => api<HotelGuest & {
    guestDetails: HotelGuestDetails | null;
    hotelReservations: HotelGuestStay[];
  }>(`/admin/hotel/guests/${id}`),
  updateGuest: (id: string, body: { name?: string; phone?: string; email?: string | null }) =>
    api(`/admin/hotel/guests/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  updateGuestDetails: (id: string, body: Partial<HotelGuestDetails>) =>
    api(`/admin/hotel/guests/${id}/details`, { method: 'PUT', body: JSON.stringify(body) }),
};

export function uploadHotelRoomTypeImage(
  roomTypeId: string,
  file: File,
  onProgress: (progress: number) => void,
): Promise<{ id: string; url: string; sortOrder: number }> {
  const form = new FormData();
  form.append('file', file);

  return new Promise((resolve, reject) => {
    let request: XMLHttpRequest;
    try {
      request = new XMLHttpRequest();
      request.open('POST', apiUrl(`/admin/hotel/room-types/${roomTypeId}/images`));
      request.withCredentials = true;
      request.setRequestHeader('Accept', 'application/json');
    } catch (error) {
      reject(error);
      return;
    }

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onerror = () => reject(new ApiError(0, "Can't reach the server. Check that the backend is running."));
    request.onload = () => {
      let payload: unknown;
      try {
        payload = JSON.parse(request.responseText);
      } catch {
        payload = null;
      }
      if (request.status >= 200 && request.status < 300) {
        resolve(payload as { id: string; url: string; sortOrder: number });
        return;
      }
      const body = payload && typeof payload === 'object' ? payload as { message?: string | string[] } : {};
      reject(new ApiError(
        request.status,
        Array.isArray(body.message) ? body.message.join(', ') : body.message ?? request.statusText,
        { body: payload },
      ));
    };
    request.send(form);
  });
}
