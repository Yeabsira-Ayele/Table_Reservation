
import { Module } from '@nestjs/common';
import { PublicCacheInvalidationModule } from '../cache-invalidation/public-cache-invalidation.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { LayoutController } from './layout.controller.js';
import { LayoutService } from './layout.service.js';

@Module({
  imports: [PrismaModule, PublicCacheInvalidationModule],
  controllers: [LayoutController],
  providers: [LayoutService],
})
export class LayoutModule {}
