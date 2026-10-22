import { Public } from '@nestjs/authentication';
import { AvailabilityQueryDto } from './dto/availability-query.dto.js';
import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { TablesService } from './tables.service.js';

@Controller('tables')
export class TablesController {
  constructor(private readonly tablesService: TablesService) {}

  @Public()
  @Get('availability')
  availability(@Query() q: AvailabilityQueryDto) {
    return this.tablesService.availability(q.date, q.start_time, q.end_time, q.party_size);
  }

  @Get()
  findAll() {
    return this.tablesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tablesService.findOne(id);
  }
}
