import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { AdminService } from './admin.service.js';
import { UpdateReservationStatusDto } from './dto/reservation-status.dto.js';

type AuthUser = { id: string };

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('items')
  getItems() {
    return this.adminService.getItems();
  }

  @Get('reservations')
  getReservations() {
    return this.adminService.getReservations();
  }

  @Patch('reservations/:id/status')
  updateReservationStatus(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateReservationStatusDto,
  ) {
    return this.adminService.updateReservationStatus(
      Number(user.id),
      id,
      dto.status,
    );
  }

  @Get('customers')
  getCustomers() {
    return this.adminService.getCustomers();
  }
}
