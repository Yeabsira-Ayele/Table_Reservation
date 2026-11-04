import { describe, expect, it } from 'vitest';
import { interactiveBookableIds, unitStateFor } from './useUnitInteraction';
import type { Item } from '@/types/table';

const item = (id: string, category: Item['category'], parentId: string | null = null): Item => ({
  id,
  typeKey: id,
  category,
  name: id,
  parentId,
  posX: 0,
  posZ: 0,
  elevation: 0,
  rotation: 0,
  width: 1,
  depth: 1,
  height: 1,
  variant: null,
  color: null,
  props: null,
  chairCount: category === 'SEAT' ? 1 : 4,
  shape: null,
  status: 'AVAILABLE',
  zoneId: null,
  retiredAt: null,
  createdAt: '',
  updatedAt: '',
});

describe('bookable scene interaction', () => {
  it('allows available tables, sofas, bar seats, and open-kitchen seats only', () => {
    const items = [
      item('table', 'SEATING'),
      item('sofa', 'SEATING'),
      item('bar-seat', 'SEAT', 'bar'),
      item('kitchen-seat', 'SEAT', 'kitchen'),
      item('bar', 'COMPOUND_SEATING'),
      item('decor', 'DECOR'),
    ];
    const states = {
      table: 'available',
      sofa: 'available',
      'bar-seat': 'available',
      'kitchen-seat': 'available',
      bar: 'available',
      decor: 'available',
    } as const;

    expect(interactiveBookableIds(items, states)).toEqual(new Set([
      'table',
      'sofa',
      'bar-seat',
      'kitchen-seat',
    ]));
  });

  it('does not make a seat under an unavailable parent selectable', () => {
    const seat = item('seat', 'SEAT', 'unavailable-bar');
    const states = { seat: 'unavailable' } as const;
    expect(unitStateFor(seat, states)).toBe('unavailable');
    expect(interactiveBookableIds([seat], states)).toEqual(new Set());
  });

  it('maps all availability states onto each bookable furniture category', () => {
    const units = [
      item('table', 'SEATING'),
      item('sofa', 'SEATING'),
      item('bar-seat', 'SEAT', 'bar'),
      item('kitchen-seat', 'SEAT', 'kitchen'),
    ];
    const states = ['available', 'reserved', 'occupied', 'too_small', 'unavailable'] as const;
    for (const state of states) {
      for (const unit of units) {
        expect(unitStateFor(unit, { [unit.id]: state })).toBe(state);
      }
    }
  });

  it('does not guess availability while the availability response is missing', () => {
    expect(interactiveBookableIds([item('table', 'SEATING')], {})).toEqual(new Set());
  });
});
