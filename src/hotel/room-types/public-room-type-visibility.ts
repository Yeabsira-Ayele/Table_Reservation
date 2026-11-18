import type { Prisma } from '@prisma/client';

// Room types have no publication flag, and photos are optional for public listings.
export function publicRoomTypeWhere(
  where: Prisma.RoomTypeWhereInput = {},
): Prisma.RoomTypeWhereInput {
  return where;
}
