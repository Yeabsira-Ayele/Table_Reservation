import { BadRequestException } from '@nestjs/common';
import { ItemCategory, ItemStatus } from '@prisma/client';
import { getCatalogItem, type CatalogItemInstance } from './item-catalog.js';
import { BOOKABLE_CATEGORIES } from './bookable-categories.js';

type ItemCandidate = Partial<CatalogItemInstance> & Record<string, unknown>;

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function validateWaiterProps(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  if (!isRecord(value)) return ['props must be an object for waiter'];

  const problems: string[] = [];
  if (
    value.behavior !== undefined &&
    value.behavior !== 'stand' &&
    value.behavior !== 'wander' &&
    value.behavior !== 'patrol'
  ) {
    problems.push('waiter.props.behavior must be stand, wander, or patrol');
  }
  for (const [field, label] of [['speed', 'speed'], ['wanderRadius', 'wanderRadius']] as const) {
    const number = value[field];
    if (number !== undefined && (!isFiniteNumber(number) || number < 0)) {
      problems.push(`waiter.props.${label} must be a non-negative number`);
    }
  }
  if (value.route !== undefined) {
    if (!Array.isArray(value.route)) {
      problems.push('waiter.props.route must be a list');
    } else {
      value.route.forEach((point, index) => {
        if (
          !isRecord(point) ||
          !isFiniteNumber(point.x) ||
          !isFiniteNumber(point.z) ||
          !isFiniteNumber(point.pause) ||
          point.pause < 0
        ) {
          problems.push(`waiter.props.route[${index}] must have finite x, z, and non-negative pause values`);
        }
      });
    }
  }
  return problems;
}

export function validateCatalogItem(raw: ItemCandidate): string[] {
  const problems: string[] = [];
  if (!raw || typeof raw !== 'object') return ['Item must be an object'];

  const definition =
    typeof raw.typeKey === 'string' ? getCatalogItem(raw.typeKey) : undefined;
  if (!definition) {
    return [`Unknown item typeKey "${String(raw.typeKey ?? '')}"`];
  }
  if (raw.category !== definition.category) {
    problems.push(`category must be ${definition.category} for ${definition.typeKey}`);
  }

  for (const dimension of ['width', 'depth', 'height'] as const) {
    const value = raw[dimension];
    if (
      !isFiniteNumber(value) ||
      value < definition.minSize[dimension] ||
      value > definition.maxSize[dimension]
    ) {
      problems.push(
        `${dimension} must be between ${definition.minSize[dimension]} and ${definition.maxSize[dimension]} for ${definition.typeKey}`,
      );
    }
  }

  if (
    definition.shape !== undefined &&
    raw.shape !== undefined &&
    raw.shape !== null &&
    raw.shape !== definition.shape
  ) {
    problems.push(`shape must be ${definition.shape} for ${definition.typeKey}`);
  }

  const chairCategory =
    definition.category === ItemCategory.SEATING ||
    definition.category === ItemCategory.COMPOUND_SEATING;
  if (!chairCategory && raw.chairCount !== undefined && raw.chairCount !== null) {
    problems.push(`chairCount is not allowed for ${definition.category}`);
  } else if (chairCategory && raw.chairCount !== undefined && raw.chairCount !== null) {
    if (
      !Number.isInteger(raw.chairCount) ||
      definition.minChairs === undefined ||
      definition.maxChairs === undefined ||
      raw.chairCount < definition.minChairs ||
      raw.chairCount > definition.maxChairs
    ) {
      problems.push(
        `chairCount must be between ${definition.minChairs} and ${definition.maxChairs} for ${definition.typeKey}`,
      );
    }
  }

  if (
    Object.hasOwn(raw, 'status') &&
    !BOOKABLE_CATEGORIES.includes(
      definition.category as (typeof BOOKABLE_CATEGORIES)[number],
    )
  ) {
    problems.push(`status can only be set for SEATING and SEAT items`);
  } else if (
    Object.hasOwn(raw, 'status') &&
    raw.status !== ItemStatus.AVAILABLE &&
    raw.status !== ItemStatus.UNAVAILABLE
  ) {
    problems.push('status must be AVAILABLE or UNAVAILABLE');
  }

  if (
    definition.variants?.length &&
    raw.variant !== undefined &&
    raw.variant !== null &&
    !definition.variants.some((variant) => variant.key === raw.variant)
  ) {
    problems.push(`Unknown variant for ${definition.typeKey}`);
  }

  if (definition.typeKey === 'waiter') {
    problems.push(...validateWaiterProps(raw.props));
  }

  return problems;
}

export function validateCatalogItems(items: readonly ItemCandidate[]): string[] {
  const problems: string[] = [];
  const byId = new Map<string, ItemCandidate>();
  const names = new Set<string>();

  for (const [index, item] of items.entries()) {
    const label = `Item ${index + 1}`;
    if (typeof item.id !== 'string' || item.id.length === 0) {
      problems.push(`${label} must have an id`);
    } else if (byId.has(item.id)) {
      problems.push(`${label} has a duplicate id`);
    } else {
      byId.set(item.id, item);
    }

    problems.push(...validateCatalogItem(item).map((problem) => `${label}: ${problem}`));
    const definition =
      typeof item.typeKey === 'string' ? getCatalogItem(item.typeKey) : undefined;
    if (
      definition &&
      BOOKABLE_CATEGORIES.includes(
        definition.category as (typeof BOOKABLE_CATEGORIES)[number],
      )
    ) {
      if (typeof item.name !== 'string' || item.name.trim().length === 0) {
        problems.push(`${label}: bookable items need a non-empty name`);
      } else {
        const normalized = item.name.trim().toLocaleLowerCase();
        if (names.has(normalized)) {
          problems.push(`${label}: bookable item name "${item.name}" is not unique`);
        }
        names.add(normalized);
      }
    }
  }

  for (const [index, item] of items.entries()) {
    const definition =
      typeof item.typeKey === 'string' ? getCatalogItem(item.typeKey) : undefined;
    if (!definition) continue;
    if (item.parentId === null || item.parentId === undefined) {
      if (definition.category === ItemCategory.SEAT) {
        problems.push(`Item ${index + 1}: SEAT items must be children of a bar or open kitchen`);
      }
      continue;
    }
    const parent = byId.get(item.parentId);
    if (!parent || typeof parent.typeKey !== 'string') {
      problems.push(`Item ${index + 1}: parent does not exist in this layout`);
      continue;
    }
    const parentDefinition = getCatalogItem(parent.typeKey);
    const allowedTypes = parentDefinition?.childTemplate?.map((template) => template.typeKey) ?? [];
    if (!allowedTypes.includes(item.typeKey ?? '')) {
      problems.push(`Item ${index + 1}: ${item.typeKey} is not a child type of ${parent.typeKey}`);
    }
  }

  return problems;
}

export function assertValidCatalogItems(items: readonly ItemCandidate[]): void {
  const problems = validateCatalogItems(items);
  if (problems.length) {
    throw new BadRequestException({
      message: 'Items do not match the catalog',
      problems,
    });
  }
}
