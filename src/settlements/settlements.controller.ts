import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { AdminRole } from '@prisma/client';
import { AllowedRoles } from '../auth/roles.decorator.js';
import {
  CreateSettlementDto,
  ResolveShortageDto,
} from './dto/settlements.dto.js';
import { SettlementsService } from './settlements.service.js';

type AuthUser = { id: string; role: AdminRole };

@Controller('settlements')
export class SettlementsController {
  constructor(private readonly settlements: SettlementsService) {}

  @AllowedRoles(AdminRole.cashier, AdminRole.admin, AdminRole.owner)
  @Get('summary')
  getSummary(@Query('date') date?: string) {
    return this.settlements.getSummary(date);
  }

  @AllowedRoles(AdminRole.cashier, AdminRole.admin, AdminRole.owner)
  @Post()
  create(
    @Body() dto: CreateSettlementDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.settlements.createSettlement(dto, Number(user.id));
  }

  @AllowedRoles(AdminRole.owner, AdminRole.admin)
  @Post(':id/resolve-shortage')
  resolveShortage(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResolveShortageDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.settlements.resolveShortage(id, dto, Number(user.id));
  }
}
