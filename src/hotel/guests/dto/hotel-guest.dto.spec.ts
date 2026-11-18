import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { describe, expect, it } from 'vitest';
import { HotelGuestsQueryDto } from './hotel-guest.dto.js';

describe('HotelGuestsQueryDto', () => {
  it('converts pagination query values and applies defaults', () => {
    const query = plainToInstance(HotelGuestsQueryDto, {
      skip: '10',
      take: '100',
    });

    expect(query.skip).toBe(10);
    expect(query.take).toBe(100);
    expect(validateSync(query)).toHaveLength(0);

    const defaults = plainToInstance(HotelGuestsQueryDto, {});
    expect(defaults.skip).toBe(0);
    expect(defaults.take).toBe(50);
  });

  it('rejects pagination sizes above 100', () => {
    const query = plainToInstance(HotelGuestsQueryDto, { take: '101' });

    expect(validateSync(query).some((error) => error.property === 'take')).toBe(true);
  });
});
