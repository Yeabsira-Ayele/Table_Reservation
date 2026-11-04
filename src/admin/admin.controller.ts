import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { AdminService } from './admin.service.js';
import { UpdateReservationStatusDto } from './dto/reservation-status.dto.js';
import { UpdateItemAvailabilityDto } from './dto/update-item-availability.dto.js';
import { AdminReservationsQueryDto } from './dto/admin-reservations-query.dto.js';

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
  getReservations(@Query() query: AdminReservationsQueryDto) {
    return this.adminService.getReservations(query);
  }

  @Patch('reservations/:id/status')
  updateReservationStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateReservationStatusDto,
  ) {
    return this.adminService.updateReservationStatus(
      Number(user.id),
      id,
      dto.status,
    );
  }

  @Patch('items/:id/availability')
  updateItemAvailability(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateItemAvailabilityDto,
  ) {
    return this.adminService.updateItemAvailability(Number(user.id), id, dto.status);
  }

  @Get('customers')
  getCustomers() {
    return this.adminService.getCustomers();
  }
}
