import { describe, expect, it } from 'vitest';
import { completeOpeningHoursWeek } from './OpeningHoursView';

describe('completeOpeningHoursWeek', () => {
  it('creates editable rows for all seven days when no hours are saved', () => {
    const week = completeOpeningHoursWeek([]);

    expect(week).toHaveLength(7);
    expect(week.map((day) => day.day_of_week)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(week.every((day) => day.is_closed)).toBe(true);
  });

  it('preserves saved days and fills missing days with defaults', () => {
    const monday = {
      day_of_week: 1,
      is_closed: false,
      open_time: '10:00',
      close_time: '18:00',
    };

    const week = completeOpeningHoursWeek([monday]);

    expect(week[1]).toEqual(monday);
    expect(week[0]).toMatchObject({ day_of_week: 0, is_closed: true });
    expect(week).toHaveLength(7);
  });
});
