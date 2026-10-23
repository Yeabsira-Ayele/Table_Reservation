// Response of GET /admin/dashboard.
export interface DashboardResponse {
  message: string;
  data: {
    totalCustomers: number;
    totalTables: number;
    availableTables: number;
    unavailableTables: number;
    totalReservations: number;
    totalAdmins: number;
    todayReservations: number;
    reservationsByStatus: Record<string, number>;
  };
}
