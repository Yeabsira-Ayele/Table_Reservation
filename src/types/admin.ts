export interface DashboardResponse {
  message: string;
  data: {
    totalCustomers: number;
    totalItems: number;
    availableItems: number;
    unavailableItems: number;
    totalBookings: number;
    totalAdmins: number;
    todayBookings: number;
    bookingsByStatus: Record<ReservationStatus, number>;
  };
}

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface AdminBookingItem {
  id: string;
  itemId: string;
  date: string;
  startTime: string;
  endTime: string;
  item: { id: string; name: string; typeKey: string; chairCount: number | null };
}

export interface AdminBooking {
  id: string;
  mode: 'SOLO' | 'GROUP';
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
  partySize: number;
  date: string;
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  specialRequests: string | null;
  confirmationCode?: string;
  items: AdminBookingItem[];
}
