
import { Controller, Get } from '@nestjs/common';
import { AdminService } from './admin.service.js';


@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('tables')
  getTables() {
    return this.adminService.getTables();
  }

  @Get('reservations')
  getReservations() {
    return this.adminService.getReservations();
  }

  @Get('customers')
  getCustomers() {
    return this.adminService.getCustomers();
  }
}
