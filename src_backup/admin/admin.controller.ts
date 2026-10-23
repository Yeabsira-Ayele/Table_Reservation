import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { AdminService } from './admin.service.js';
import { CreateTableDto, UpdateTableDto } from './dto/table.dto.js';
import { CreateZoneDto, UpdateZoneDto } from './dto/zone.dto.js';
import { UpdateReservationStatusDto } from './dto/reservation-status.dto.js';

type AuthUser = { id: string };

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ── Dashboard ──
  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  // ── Tables ──
  @Get('tables')
  getTables() {
    return this.adminService.getTables();
  }

  @Post('tables')
  createTable(@CurrentUser() user: AuthUser, @Body() dto: CreateTableDto) {
    return this.adminService.createTable(Number(user.id), dto);
  }

  @Patch('tables/:id')
  updateTable(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTableDto,
  ) {
    return this.adminService.updateTable(Number(user.id), id, dto);
  }

  @Delete('tables/:id')
  deleteTable(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.adminService.deleteTable(Number(user.id), id);
  }

  // ── Zones ──
  @Get('zones')
  getZones() {
    return this.adminService.getZones();
  }

  @Post('zones')
  createZone(@CurrentUser() user: AuthUser, @Body() dto: CreateZoneDto) {
    return this.adminService.createZone(Number(user.id), dto);
  }

  @Patch('zones/:id')
  updateZone(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateZoneDto,
  ) {
    return this.adminService.updateZone(Number(user.id), id, dto);
  }

  @Delete('zones/:id')
  deleteZone(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.adminService.deleteZone(Number(user.id), id);
  }

  // ── Reservations ──
  @Get('reservations')
  getReservations() {
    return this.adminService.getReservations();
  }

  @Patch('reservations/:id/status')
  updateReservationStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReservationStatusDto,
  ) {
    return this.adminService.updateReservationStatus(
      Number(user.id),
      id,
      dto.status,
    );
  }

  // ── Customers ──
  @Get('customers')
  getCustomers() {
    return this.adminService.getCustomers();
  }
}