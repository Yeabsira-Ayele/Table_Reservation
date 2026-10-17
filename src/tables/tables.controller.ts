import { Public } from '@nestjs/authentication';
import { AvailabilityQueryDto } from './dto/availability-query.dto.js';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { TablesService } from './tables.service.js';
import { TableStatus } from '@prisma/client';

@Controller('tables')
export class TablesController {
  constructor(private readonly tablesService: TablesService) {}

  @Public()
  @Get('availability')
  availability(@Query() q: AvailabilityQueryDto) {
    return this.tablesService.availability(q.date, q.start_time, q.end_time);
  }

  @Post()
  create(
    @Body()
    body: {
      name: string;
      seating_capacity: number;
      status?: TableStatus;
    },
  ) {
    return this.tablesService.create(body);
  }

  @Get()
  findAll() {
    return this.tablesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tablesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      name?: string;
      seating_capacity?: number;
      status?: TableStatus;
    },
  ) {
    return this.tablesService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tablesService.remove(id);
  }
}
