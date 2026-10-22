/**
 * Restaurant floor size. Change these four numbers to resize the room.
 * The bar and the left window are at the left, so the room grows/shrinks to the right.
 */
const minX = -10; // left window
const maxX = 6; // right wall (was 10)
const minZ = -7; // back wall (bar side)
const maxZ = 7; // front wall (entrance)

export const ROOM = {
  minX,
  maxX,
  minZ,
  maxZ,
  width: maxX - minX,
  depth: maxZ - minZ,
  cx: (minX + maxX) / 2,
  cz: (minZ + maxZ) / 2,
};