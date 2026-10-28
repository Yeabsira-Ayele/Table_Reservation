
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { LayoutController } from './layout.controller.js';
import { LayoutService } from './layout.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [LayoutController],
  providers: [LayoutService],
})
export class LayoutModule {}
