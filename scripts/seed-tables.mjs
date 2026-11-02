import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { PasswordHasher } from '@nestjs/authentication';
import { ItemCategory, ItemStatus, PrismaClient } from '@prisma/client';
import { ITEM_CATALOG_BY_KEY, generateCatalogChildren } from '../src/catalog/item-catalog.ts';

const prisma = new PrismaClient();
const passwordHasher = new PasswordHasher();

const defaultRoom = {
  id: 'main',
  floorWidth: 20,
  floorDepth: 23,
  floorFinish: 'oak',
  wallHeight: 3,
  wallThickness: 0.2,
  wallFinish: 'warm-white',
  wallsHidden: false,
};

const seedItems = [
  { typeKey: 'table-2', name: 'Window Table 1', posX: -9, posZ: -5, chairCount: 2 },
  { typeKey: 'table-2', name: 'Window Table 2', posX: -9, posZ: -2, chairCount: 2 },
  { typeKey: 'table-4', name: 'Dining Table 1', posX: -5, posZ: -4, chairCount: 4 },
  { typeKey: 'table-4', name: 'Dining Table 2', posX: -2, posZ: 1, chairCount: 4 },
  { typeKey: 'group-table', name: 'Family Table', posX: 3, posZ: -3, chairCount: 8 },
  { typeKey: 'round-table', name: 'Round Table', posX: 4, posZ: 2, chairCount: 6 },
  { typeKey: 'bistro-set', name: 'Bistro Table', posX: -7, posZ: 5, chairCount: 2 },
  { typeKey: 'oak-bistro', name: 'Oak Bistro', posX: -4, posZ: 7, chairCount: 2, variant: 'oak' },
  { typeKey: 'dining-set', name: 'Dining Set', posX: 0, posZ: -7, chairCount: 6 },
  { typeKey: 'horn-chair-table', name: 'Horn Chair Table', posX: 3, posZ: 6, chairCount: 4 },
  { typeKey: 'sofa', name: 'Lounge Sofa', posX: -9, posZ: 9, chairCount: 3 },
  { typeKey: 'booth-sofa', name: 'Corner Booth', posX: 5, posZ: 9, chairCount: 4 },
  { typeKey: 'bar', name: 'Main Bar', posX: 5, posZ: -8, chairCount: 5 },
  { typeKey: 'open-kitchen', name: 'Open Kitchen Counter', posX: 0, posZ: 10, chairCount: 3 },
  { typeKey: 'kitchen', name: 'Kitchen', posX: -10, posZ: -9 },
  { typeKey: 'toilet', name: 'Restroom', posX: 7, posZ: -9 },
  { typeKey: 'entrance', name: 'Main Entrance', posX: -2, posZ: 10 },
  { typeKey: 'feature-wall', name: 'Feature Wall', posX: 7, posZ: 4 },
  { typeKey: 'video-wall', name: 'Video Wall', posX: 7, posZ: 0 },
  { typeKey: 'plants', name: 'Corner Plants', posX: -10, posZ: 5 },
  { typeKey: 'partitions', name: 'Dining Partition', posX: 1, posZ: 4 },
  { typeKey: 'pumpkin-chair', name: 'Pumpkin Accent Chair', posX: -7, posZ: -8 },
  { typeKey: 'horn-chair', name: 'Horn Accent Chair', posX: 6, posZ: -5 },
];

const settings = [
  ['maxItemsPerGroup', 10],
  ['maxGuestsPerGroup', 30],
  ['bookingProtectionEnabled', false],
];

const time = (value) => new Date(`1970-01-01T${value}:00.000Z`);

function itemForSeed(seed) {
  const definition = ITEM_CATALOG_BY_KEY.get(seed.typeKey);
  if (!definition) throw new Error(`Missing catalog type ${seed.typeKey}`);
  return {
    id: randomUUID(),
    typeKey: definition.typeKey,
    category: definition.category,
    name: seed.name,
    parentId: null,
    posX: seed.posX,
    posZ: seed.posZ,
    elevation: 0,
    rotation: 0,
    ...definition.defaultSize,
    variant: seed.variant ?? null,
    chairCount: seed.chairCount ?? definition.defaultChairs ?? null,
    shape: definition.shape ?? null,
    ...(definition.category === ItemCategory.SEATING
      ? { status: ItemStatus.AVAILABLE }
      : {}),
  };
}

async function seedItem(seed) {
  const parent = itemForSeed(seed);
  await prisma.item.create({ data: parent });
  const children = generateCatalogChildren(parent);
  if (children.length) {
    await prisma.item.createMany({
      data: children.map((child) => ({
        ...child,
        parentId: parent.id,
        ...(child.category === ItemCategory.SEAT
          ? { status: ItemStatus.AVAILABLE }
          : {}),
      })),
    });
  }
}

try {
  const hashed_password = await passwordHasher.hash('admin123');
  const admin = await prisma.admin.upsert({
    where: { email: 'admin@gmail.com' },
    update: {
      name: 'admin',
      hashed_password,
      role: 'owner',
      is_active: true,
    },
    create: {
      name: 'admin',
      email: 'admin@gmail.com',
      hashed_password,
      role: 'owner',
    },
  });

  await prisma.room.upsert({
    where: { id: defaultRoom.id },
    update: defaultRoom,
    create: defaultRoom,
  });

  await prisma.bookingGroup.deleteMany();
  await prisma.item.deleteMany();
  for (const seed of seedItems) await seedItem(seed);

  for (const [key, value] of settings) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  for (let day = 0; day <= 6; day += 1) {
    await prisma.openingHours.upsert({
      where: { day_of_week: day },
      update: {},
      create: {
        day_of_week: day,
        open_time: time('12:00'),
        close_time: time('21:00'),
      },
    });
  }

  console.log(
    `Seeded Room, ${seedItems.length} catalog items with generated children, default settings, opening hours, and admin ${admin.email}.`,
  );
} finally {
  await prisma.$disconnect();
}
