import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { AdminRole } from '@prisma/client';
import { AllowedRoles } from '../auth/roles.decorator.js';
import {
  CreateStaffAccountDto,
  ResetStaffPasswordDto,
} from './dto/staff-accounts.dto.js';
import { StaffAccountsService } from './staff-accounts.service.js';

type AuthUser = { id: string; role: AdminRole };

@AllowedRoles(AdminRole.owner, AdminRole.admin)
@Controller('admin/staff-accounts')
export class StaffAccountsController {
  constructor(private readonly staffAccounts: StaffAccountsService) {}

  @Get()
  list() {
    return this.staffAccounts.list();
  }

  @Post()
  create(@Body() dto: CreateStaffAccountDto, @CurrentUser() user: AuthUser) {
    return this.staffAccounts.create(dto, Number(user.id));
  }

  @Patch(':id/deactivate')
  deactivate(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.staffAccounts.deactivate(id, Number(user.id));
  }

  @Patch(':id/reset-password')
  resetPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResetStaffPasswordDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.staffAccounts.resetPassword(id, dto, Number(user.id));
  }
}
