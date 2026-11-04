import { api } from './api';
import { ITEM_CATEGORIES, type Catalog, type ItemTypeDef } from '@/types/table';

let catalogRequest: Promise<Catalog> | null = null;

function isSize(value: unknown): value is { width: number; depth: number; height: number } {
  if (!value || typeof value !== 'object') return false;
  const size = value as Record<string, unknown>;
  return ['width', 'depth', 'height'].every(
    (dimension) => typeof size[dimension] === 'number' && Number.isFinite(size[dimension]),
  );
}

function isItemTypeDef(value: unknown): value is ItemTypeDef {
  if (!value || typeof value !== 'object') return false;
  const type = value as Record<string, unknown>;
  return (
    typeof type.typeKey === 'string' &&
    typeof type.label === 'string' &&
    typeof type.category === 'string' &&
    ITEM_CATEGORIES.includes(type.category as ItemTypeDef['category']) &&
    isSize(type.defaultSize) &&
    isSize(type.minSize) &&
    isSize(type.maxSize) &&
    typeof type.modelBuilder === 'string'
  );
}

function isCatalog(value: unknown): value is Catalog {
  return Array.isArray(value) && value.every(isItemTypeDef);
}

export function getCatalog(): Promise<Catalog> {
  if (!catalogRequest) {
    catalogRequest = api<unknown>('/catalog')
      .then((response) => {
        if (!isCatalog(response)) {
          throw new Error('The catalog response does not match the catalog contract.');
        }
        return response;
      })
      .catch((error: unknown) => {
        catalogRequest = null;
        throw error;
      });
  }
  return catalogRequest;
}

export function clearCatalogCache() {
  catalogRequest = null;
}
