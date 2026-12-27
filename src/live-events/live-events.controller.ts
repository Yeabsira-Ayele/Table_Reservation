import { Controller, MessageEvent, Sse } from '@nestjs/common';
import { Observable, filter, from, map, merge, switchMap, takeUntil, throwError, timer } from 'rxjs';
import { catchError } from 'rxjs';
import { CurrentSession, CurrentUser } from '@nestjs/authentication';
import type { SessionRecord } from '@nestjs/authentication';
import { AdminRole } from '@prisma/client';
import { AllowedRoles } from '../auth/roles.decorator.js';
import { LiveEventsService } from './live-events.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

type AuthUser = { id: string; role: AdminRole };

@Controller('live')
export class LiveEventsController {
  constructor(
    private readonly liveEvents: LiveEventsService,
    private readonly prisma: PrismaService,
  ) {}

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Sse('orders')
  stream(
    @CurrentUser() user: AuthUser,
    @CurrentSession() session: SessionRecord,
  ): Observable<MessageEvent> {
    const heartbeat = timer(15_000, 15_000).pipe(
      switchMap(() =>
        from(
          this.prisma.session.findUnique({
            where: { session_id: session.id },
            select: {
              expires_at: true,
              admin: { select: { is_active: true } },
            },
          }),
        ).pipe(
          switchMap((row) =>
            row &&
            row.expires_at.getTime() > Date.now() &&
            row.admin.is_active
              ? from([{ data: 'heartbeat' } as MessageEvent])
              : throwError(() => new Error('Session ended')),
          ),
        ),
      ),
      catchError(() => from([])),
    );
    const events = this.liveEvents.events.pipe(
      filter((event) => user.role !== AdminRole.waiter || event.waiterId === Number(user.id)),
      map((event) =>
        event.type === 'payment'
          ? ({
              type: 'payment',
              data: JSON.stringify({ orderId: event.orderId, paymentId: event.paymentId }),
            } as MessageEvent)
          : ({
              type: 'order',
              data: JSON.stringify({ orderId: event.orderId }),
            } as MessageEvent),
      ),
    );
    return merge(events, heartbeat).pipe(
      takeUntil(this.liveEvents.closed.pipe(filter((id) => id === Number(user.id)))),
    );
  }
}
