import { Module } from '@nestjs/common';
import { PublicCacheInvalidationService } from './public-cache-invalidation.service.js';

@Module({
  providers: [PublicCacheInvalidationService],
  exports: [PublicCacheInvalidationService],
})
export class PublicCacheInvalidationModule {}
