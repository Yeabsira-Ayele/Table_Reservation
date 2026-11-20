import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { ContentModule } from './content.module.js';
import { FoodService } from './food/food.service.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { ContactMessagesService } from './contact/contact-messages.service.js';

describe('ContentModule wiring', () => {
  it('resolves every controller and provider', async () => {
    const mod = await Test.createTestingModule({ imports: [ContentModule] })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();
    expect(mod.get(FoodService)).toBeDefined();
    expect(mod.get(CloudinaryService)).toBeDefined();
    expect(mod.get(ContactMessagesService)).toBeDefined();
  });
});
