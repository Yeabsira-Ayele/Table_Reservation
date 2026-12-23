import { Controller, Get, Query } from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { AllowedRoles } from '../auth/roles.decorator.js';
import { ReportsQueryDto } from './dto/reports.dto.js';
import { ReportsService } from './reports.service.js';

@AllowedRoles(AdminRole.owner, AdminRole.admin)
@Controller('admin/reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get()
  getReports(@Query() query: ReportsQueryDto) {
    return this.reports.getReports(query);
  }
}
