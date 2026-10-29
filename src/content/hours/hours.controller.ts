import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../content-utils.js';
import { UpdateOpeningHoursDto } from '../dto/opening-hours.dto.js';
import { HoursService } from './hours.service.js';

@Controller('admin/opening-hours')
export class HoursController {
  constructor(private readonly hours: HoursService) {}

  @Get()
  get() {
    return this.hours.getAdmin();
  }

  @Put()
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdateOpeningHoursDto) {
    return this.hours.update(Number(user.id), dto);
  }
}
