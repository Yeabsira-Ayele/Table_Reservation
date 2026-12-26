import { Module } from '@nestjs/common';
import { PublicCacheInvalidationService } from './public-cache-invalidation.service.js';
import { PublicFoodCacheService } from '../content/public/public-food-cache.service.js';

@Module({
  providers: [PublicCacheInvalidationService, PublicFoodCacheService],
  exports: [PublicCacheInvalidationService, PublicFoodCacheService],
})
export class PublicCacheInvalidationModule {}
