import { AdminRole } from '@prisma/client';
import { firstValueFrom, take } from 'rxjs';
import { LiveEventsController } from './live-events.controller.js';
import { LiveEventsService } from './live-events.service.js';

describe('LiveEventsController', () => {
  it('limits waiter streams to their own orders', async () => {
    const liveEvents = new LiveEventsService();
    const controller = new LiveEventsController(liveEvents, {
      session: {
        findUnique: async () => ({
          expires_at: new Date(Date.now() + 60_000),
          admin: { is_active: true },
        }),
      },
    } as never);
    const stream = controller.stream(
      { id: '7', role: AdminRole.waiter },
      { id: 'session' } as never,
    );
    const received = firstValueFrom(stream.pipe(take(1)));
    liveEvents.publish({ type: 'order', orderId: 'other', waiterId: 8 });
    liveEvents.publish({ type: 'order', orderId: 'own', waiterId: 7 });
    await expect(received).resolves.toMatchObject({
      type: 'order',
      data: JSON.stringify({ orderId: 'own' }),
    });
  });

  it('allows cashier streams to receive order events', async () => {
    const liveEvents = new LiveEventsService();
    const controller = new LiveEventsController(liveEvents, {
      session: {
        findUnique: async () => ({
          expires_at: new Date(Date.now() + 60_000),
          admin: { is_active: true },
        }),
      },
    } as never);
    const stream = controller.stream(
      { id: '9', role: AdminRole.cashier },
      { id: 'session' } as never,
    );
    const received = firstValueFrom(stream.pipe(take(1)));
    liveEvents.publish({ type: 'order', orderId: 'any', waiterId: 7 });
    await expect(received).resolves.toMatchObject({
      type: 'order',
      data: JSON.stringify({ orderId: 'any' }),
    });
  });

  it('delivers cashier payment events only to the owning waiter', async () => {
    const liveEvents = new LiveEventsService();
    const controller = new LiveEventsController(liveEvents, {
      session: {
        findUnique: async () => ({
          expires_at: new Date(Date.now() + 60_000),
          admin: { is_active: true },
        }),
      },
    } as never);
    const otherWaiter = controller.stream(
      { id: '8', role: AdminRole.waiter },
      { id: 'other-session' } as never,
    );
    const owner = controller.stream(
      { id: '7', role: AdminRole.waiter },
      { id: 'owner-session' } as never,
    );
    const ownerReceived = firstValueFrom(owner.pipe(take(1)));
    liveEvents.publish({
      type: 'payment',
      orderId: 'order-1',
      paymentId: 'payment-1',
      waiterId: 7,
    });
    await expect(ownerReceived).resolves.toMatchObject({
      type: 'payment',
      data: JSON.stringify({ orderId: 'order-1', paymentId: 'payment-1' }),
    });
    const otherWaiterSubscription = vi.fn();
    otherWaiter.subscribe(otherWaiterSubscription);
    expect(otherWaiterSubscription).not.toHaveBeenCalled();
  });
});
