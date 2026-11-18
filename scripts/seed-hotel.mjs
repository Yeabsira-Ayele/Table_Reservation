import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const amenities = [
  { name: 'Free High-Speed Wi-Fi', icon: 'wifi' },
  { name: 'Air Conditioning', icon: 'snowflake' },
  { name: 'Smart TV', icon: 'tv' },
  { name: 'Mini Bar', icon: 'wine' },
  { name: 'King-Size Bed', icon: 'bed' },
  { name: 'Private Bathroom', icon: 'shower' },
  { name: 'Rainfall Shower', icon: 'shower-head' },
  { name: 'Bathtub', icon: 'bathtub' },
  { name: 'Coffee & Tea Maker', icon: 'coffee' },
  { name: 'Safe Box', icon: 'shield-check' },
  { name: 'City View', icon: 'building' },
  { name: 'Balcony', icon: 'door-open' },
  { name: 'Work Desk', icon: 'laptop' },
  { name: 'Premium Toiletries', icon: 'sparkles' },
  { name: '24-Hour Room Service', icon: 'clock' },
  { name: 'Complimentary Breakfast', icon: 'utensils' },
  { name: 'Living Room', icon: 'sofa' },
  { name: 'Dining Area', icon: 'utensils' },
  { name: 'Jacuzzi', icon: 'waves' },
  { name: 'Butler Service', icon: 'concierge-bell' },
];

const roomTypes = [
  {
    name: 'Deluxe King Room',
    maxAdults: 2,
    maxChildren: 1,
    basePrice: 8500,
    description:
      'A refined room featuring a spacious king-size bed, elegant furnishings, a modern private bathroom, and a relaxing atmosphere for couples or solo travelers.',
    amenities: [
      'Free High-Speed Wi-Fi',
      'Air Conditioning',
      'Smart TV',
      'King-Size Bed',
      'Private Bathroom',
      'Rainfall Shower',
      'Coffee & Tea Maker',
      'Safe Box',
      'Premium Toiletries',
    ],
  },
  {
    name: 'Deluxe Twin Room',
    maxAdults: 2,
    maxChildren: 1,
    basePrice: 9000,
    description:
      'A comfortable luxury room with two premium twin beds, contemporary furnishings, a private bathroom, and thoughtful amenities for friends or family.',
    amenities: [
      'Free High-Speed Wi-Fi',
      'Air Conditioning',
      'Smart TV',
      'Private Bathroom',
      'Rainfall Shower',
      'Coffee & Tea Maker',
      'Safe Box',
      'Work Desk',
      'Premium Toiletries',
    ],
  },
  {
    name: 'Executive Suite',
    maxAdults: 2,
    maxChildren: 2,
    basePrice: 15000,
    description:
      'A spacious suite combining a premium bedroom with a comfortable sitting area, dedicated workspace, and upgraded amenities for business and leisure guests.',
    amenities: [
      'Free High-Speed Wi-Fi',
      'Air Conditioning',
      'Smart TV',
      'Mini Bar',
      'King-Size Bed',
      'Private Bathroom',
      'Bathtub',
      'Coffee & Tea Maker',
      'Safe Box',
      'City View',
      'Work Desk',
      '24-Hour Room Service',
      'Complimentary Breakfast',
      'Living Room',
    ],
  },
  {
    name: 'Junior Suite',
    maxAdults: 2,
    maxChildren: 2,
    basePrice: 18000,
    description:
      'An elegant suite with a king-size bed, stylish lounge area, premium bathroom, and beautiful city views for an elevated stay.',
    amenities: [
      'Free High-Speed Wi-Fi',
      'Air Conditioning',
      'Smart TV',
      'Mini Bar',
      'King-Size Bed',
      'Private Bathroom',
      'Rainfall Shower',
      'Bathtub',
      'Coffee & Tea Maker',
      'Safe Box',
      'City View',
      'Balcony',
      'Premium Toiletries',
      '24-Hour Room Service',
      'Complimentary Breakfast',
      'Living Room',
    ],
  },
  {
    name: 'Presidential Suite',
    maxAdults: 4,
    maxChildren: 2,
    basePrice: 35000,
    description:
      'An exclusive luxury suite featuring a master bedroom, separate living and dining areas, spacious bathroom, premium amenities, and personalized service.',
    amenities: [
      'Free High-Speed Wi-Fi',
      'Air Conditioning',
      'Smart TV',
      'Mini Bar',
      'King-Size Bed',
      'Private Bathroom',
      'Rainfall Shower',
      'Bathtub',
      'Coffee & Tea Maker',
      'Safe Box',
      'City View',
      'Balcony',
      'Premium Toiletries',
      '24-Hour Room Service',
      'Complimentary Breakfast',
      'Living Room',
      'Dining Area',
      'Jacuzzi',
      'Butler Service',
    ],
  },
];

const rooms = [
  { roomNumber: '101', floor: 1, roomType: 'Deluxe King Room' },
  { roomNumber: '102', floor: 1, roomType: 'Deluxe King Room' },
  { roomNumber: '201', floor: 2, roomType: 'Deluxe King Room' },
  { roomNumber: '103', floor: 1, roomType: 'Deluxe Twin Room' },
  { roomNumber: '104', floor: 1, roomType: 'Deluxe Twin Room' },
  { roomNumber: '202', floor: 2, roomType: 'Deluxe Twin Room' },
  { roomNumber: '301', floor: 3, roomType: 'Executive Suite' },
  { roomNumber: '302', floor: 3, roomType: 'Executive Suite' },
  { roomNumber: '401', floor: 4, roomType: 'Junior Suite' },
  { roomNumber: '402', floor: 4, roomType: 'Junior Suite' },
  { roomNumber: '501', floor: 5, roomType: 'Presidential Suite' },
];

async function findByName(client, model, name) {
  return client[model].findFirst({
    where: { name: { equals: name, mode: 'insensitive' } },
  });
}

async function main() {
  const amenityByName = new Map();
  const createdAmenities = [];
  const inactiveAmenities = [];

  for (const amenityData of amenities) {
    let amenity = await findByName(prisma, 'amenity', amenityData.name);
    if (!amenity) {
      amenity = await prisma.amenity.create({
        data: { ...amenityData, isActive: true },
      });
      createdAmenities.push(amenity.name);
    } else if (!amenity.isActive) {
      inactiveAmenities.push(amenity.name);
    }
    amenityByName.set(amenityData.name, amenity);
  }

  const roomTypeByName = new Map();
  const createdRoomTypes = [];

  for (const roomTypeData of roomTypes) {
    let roomType = await findByName(prisma, 'roomType', roomTypeData.name);
    if (!roomType) {
      roomType = await prisma.roomType.create({
        data: {
          name: roomTypeData.name,
          description: roomTypeData.description,
          maxAdults: roomTypeData.maxAdults,
          maxChildren: roomTypeData.maxChildren,
          basePrice: roomTypeData.basePrice,
        },
      });
      await prisma.roomTypeAmenity.createMany({
        data: roomTypeData.amenities.map((name) => ({
          roomTypeId: roomType.id,
          amenityId: amenityByName.get(name).id,
        })),
      });
      createdRoomTypes.push(roomType.name);
    }
    roomTypeByName.set(roomTypeData.name, roomType);
  }

  const createdRooms = [];
  const conflictingRooms = [];
  for (const roomData of rooms) {
    const roomType = roomTypeByName.get(roomData.roomType);
    const existing = await prisma.hotelRoom.findUnique({
      where: { roomNumber: roomData.roomNumber },
    });
    if (existing) {
      if (
        existing.roomTypeId !== roomType.id ||
        existing.floor !== roomData.floor
      ) {
        conflictingRooms.push(roomData.roomNumber);
      }
      continue;
    }

    await prisma.hotelRoom.create({
      data: {
        roomNumber: roomData.roomNumber,
        floor: roomData.floor,
        roomTypeId: roomType.id,
      },
    });
    createdRooms.push(roomData.roomNumber);
  }

  const result = {
    createdAmenities,
    inactiveAmenities,
    createdRoomTypes,
    createdRooms,
    conflictingRooms,
  };

  console.log(
    `Hotel seed complete: ${result.createdAmenities.length} amenities, ${result.createdRoomTypes.length} room types, and ${result.createdRooms.length} rooms added.`,
  );
  if (result.inactiveAmenities.length) {
    console.warn(
      `Existing inactive amenities were preserved: ${result.inactiveAmenities.join(', ')}`,
    );
  }
  if (result.conflictingRooms.length) {
    console.warn(
      `Existing rooms with these numbers were preserved unchanged: ${result.conflictingRooms.join(', ')}`,
    );
  }
}

main()
  .catch((error) => {
    console.error('HOTEL SEED FAILED:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
