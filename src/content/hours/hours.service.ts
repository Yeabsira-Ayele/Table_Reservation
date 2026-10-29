import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { dbTimeToHHmm, hhmmToDbTime } from '../../reservations/time-range.js';
import { ContentAccessService } from '../content-access.service.js';
import { audit } from '../content-utils.js';
import type { UpdateOpeningHoursDto } from '../dto/opening-hours.dto.js';

type Row = { id: number; day_of_week: number; open_time: Date; close_time: Date; is_closed: boolean };

// day_of_week: 0 = Sunday ... 6 = Saturday (the same as Date#getUTCDay, which the
// reservation service uses to look the day up). Times are "HH:mm"; close_time is the
// LAST SEATING time (inclusive), exactly how reservations treat it.
const present = (r: Row) => ({
  id: r.id,
  day_of_week: r.day_of_week,
  is_closed: r.is_closed,
  open_time: dbTimeToHHmm(r.open_time),
  close_time: dbTimeToHHmm(r.close_time),
});

@Injectable()
export class HoursService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: ContentAccessService,
  ) {}

  async getAdmin() {
    const rows = await this.prisma.openingHours.findMany({ orderBy: { day_of_week: 'asc' } });
    return rows.map(present);
  }

  async getPublic() {
    const rows = await this.prisma.openingHours.findMany({ orderBy: { day_of_week: 'asc' } });
    return rows.map(({ day_of_week, is_closed, open_time, close_time }) => ({
      day_of_week,
      is_closed,
      open_time: dbTimeToHHmm(open_time),
      close_time: dbTimeToHHmm(close_time),
    }));
  }

  async update(adminId: number, dto: UpdateOpeningHoursDto) {
    await this.access.assertCanManage(adminId);

    const seen = new Set(dto.days.map((d) => d.day_of_week));
    if (seen.size !== 7) {
      throw new BadRequestException('Send exactly one entry for each day of the week (0-6)');
    }
    for (const d of dto.days) {
      if (!d.is_closed && d.open_time! >= d.close_time!) {
        throw new BadRequestException(
          `close_time must be after open_time (day ${d.day_of_week})`,
        );
      }
    }

    const before = await this.prisma.openingHours.findMany();
    const byDay = new Map(before.map((r) => [r.day_of_week, r]));

    const after = await this.prisma.$transaction(async (tx) => {
      const out: Row[] = [];
      for (const d of dto.days) {
        const current = byDay.get(d.day_of_week);
        // A closed day may omit its times; keep what is stored (columns are NOT NULL).
        const open = d.open_time ?? (current ? dbTimeToHHmm(current.open_time) : '00:00');
        const close = d.close_time ?? (current ? dbTimeToHHmm(current.close_time) : '00:00');
        out.push(
          await tx.openingHours.upsert({
            where: { day_of_week: d.day_of_week },
            create: {
              day_of_week: d.day_of_week,
              is_closed: d.is_closed,
              open_time: hhmmToDbTime(open),
              close_time: hhmmToDbTime(close),
            },
            update: {
              is_closed: d.is_closed,
              open_time: hhmmToDbTime(open),
              close_time: hhmmToDbTime(close),
            },
          }),
        );
      }
      await audit(tx, adminId, 'opening_hours.update', 'OpeningHours', null, {
        before: before.map(present),
        after: out.map(present),
      });
      return out;
    });
    return after.sort((a, b) => a.day_of_week - b.day_of_week).map(present);
  }
}
