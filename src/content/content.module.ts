import { Module } from '@nestjs/common';
import { PublicCacheInvalidationModule } from '../cache-invalidation/public-cache-invalidation.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { ImageCleanupService } from './cloudinary/image-cleanup.service.js';
import { ChefsController } from './chefs/chefs.controller.js';
import { ChefsService } from './chefs/chefs.service.js';
import { ContactMessagesAdminController } from './contact/contact-messages-admin.controller.js';
import { ContactMessagesController } from './contact/contact-messages.controller.js';
import { ContactMessagesService } from './contact/contact-messages.service.js';
import { ContentAccessService } from './content-access.service.js';
import { FoodController } from './food/food.controller.js';
import { FoodService } from './food/food.service.js';
import { HoursController } from './hours/hours.controller.js';
import { HoursService } from './hours/hours.service.js';
import { ProfileController } from './profile/profile.controller.js';
import { ProfileService } from './profile/profile.service.js';
import { PublicContentController } from './public/public-content.controller.js';
import { TestimonialsController } from './testimonials/testimonials.controller.js';
import { TestimonialsService } from './testimonials/testimonials.service.js';
import { UploadsController } from './uploads/uploads.controller.js';

// Website content management (menu, profile, hours, chefs, testimonials) + Cloudinary uploads.
@Module({
  imports: [PrismaModule, PublicCacheInvalidationModule],
  controllers: [
    UploadsController,
    FoodController,
    ProfileController,
    HoursController,
    ChefsController,
    TestimonialsController,
    PublicContentController,
    ContactMessagesController,
    ContactMessagesAdminController,
  ],
  providers: [
    CloudinaryService,
    ImageCleanupService,
    ContentAccessService,
    FoodService,
    ProfileService,
    HoursService,
    ChefsService,
    TestimonialsService,
    ContactMessagesService,
  ],
})
export class ContentModule {}
