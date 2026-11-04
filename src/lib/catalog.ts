import { api } from './api';
import type { Catalog } from '@/types/table';

let catalogRequest: Promise<Catalog> | null = null;

function isRoom(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const room = value as Partial<Catalog['default_room']>;
  return (
    typeof room.floor_width === 'number' &&
    typeof room.floor_depth === 'number' &&
    typeof room.floor_finish === 'string' &&
    typeof room.wall_height === 'number' &&
    typeof room.wall_thickness === 'number' &&
    (room.wall_finish === null || typeof room.wall_finish === 'string') &&
    typeof room.walls_hidden === 'boolean'
  );
}

function isCatalog(value: unknown): value is Catalog {
  if (!value || typeof value !== 'object') return false;
  const catalog = value as Partial<Catalog>;
  return (
    Array.isArray(catalog.types) &&
    catalog.types.every(
      (type) =>
        typeof type.type_key === 'string' &&
        typeof type.label === 'string' &&
        typeof type.model_builder === 'string' &&
        !!type.default_size &&
        typeof type.default_size.width === 'number' &&
        typeof type.default_size.depth === 'number' &&
        typeof type.default_size.height === 'number',
    ) &&
    Array.isArray(catalog.floor_finishes) &&
    catalog.floor_finishes.every((finish) => typeof finish === 'string') &&
    !!catalog.room_limits &&
    Object.values(catalog.room_limits).every((limit) => typeof limit === 'number') &&
    isRoom(catalog.default_room) &&
    typeof catalog.max_items === 'number' &&
    Number.isInteger(catalog.max_items) &&
    catalog.max_items > 0
  );
}

export function getCatalog(): Promise<Catalog> {
  if (!catalogRequest) {
    catalogRequest = api<unknown>('/catalog').then((response) => {
      if (!isCatalog(response)) {
        throw new Error('The catalog response does not match the catalog contract.');
      }
      return response;
    }).catch((error: unknown) => {
      catalogRequest = null;
      throw error;
    });
  }
  return catalogRequest;
}

export function clearCatalogCache() {
  catalogRequest = null;
}
