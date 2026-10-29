import { ImageCleanupService } from './image-cleanup.service.js';

const OURS = 'https://res.cloudinary.com/democloud/image/upload/v1/restaurant/food/a.jpg';

function build(counts = { food: 0, chef: 0, testimonial: 0, profile: 0 }) {
  const prisma = {
    foodItem: { count: vi.fn(async () => counts.food) },
    chef: { count: vi.fn(async () => counts.chef) },
    testimonial: { count: vi.fn(async () => counts.testimonial) },
    restaurantProfile: { count: vi.fn(async () => counts.profile) },
  };
  const cloudinary = { cloudName: 'democloud', destroyByPublicId: vi.fn(async () => true) };
  return { svc: new ImageCleanupService(prisma as never, cloudinary as never), prisma, cloudinary };
}

describe('ImageCleanupService', () => {
  it('deletes an unreferenced image of ours', async () => {
    const { svc, cloudinary } = build();
    await svc.releaseIfUnused(OURS);
    expect(cloudinary.destroyByPublicId).toHaveBeenCalledWith('restaurant/food/a');
  });

  it.each([['food'], ['chef'], ['testimonial'], ['profile']] as const)(
    'keeps the image while a %s row still uses it',
    async (which) => {
      const { svc, cloudinary } = build({ food: 0, chef: 0, testimonial: 0, profile: 0, [which]: 1 });
      await svc.releaseIfUnused(OURS);
      expect(cloudinary.destroyByPublicId).not.toHaveBeenCalled();
    },
  );

  it('ignores empty values and foreign URLs', async () => {
    const { svc, cloudinary } = build();
    await svc.releaseIfUnused(null);
    await svc.releaseIfUnused('https://example.com/photo.jpg');
    expect(cloudinary.destroyByPublicId).not.toHaveBeenCalled();
  });

  it('swallows database errors', async () => {
    const { svc, prisma } = build();
    prisma.foodItem.count.mockRejectedValue(new Error('db down'));
    await expect(svc.releaseIfUnused(OURS)).resolves.toBeUndefined();
  });
});
