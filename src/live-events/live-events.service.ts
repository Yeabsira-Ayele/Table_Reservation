import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

export type LiveEvent =
  | { type: 'order'; orderId: string; waiterId: number }
  | { type: 'payment'; orderId: string; paymentId: string; waiterId: number };

@Injectable()
export class LiveEventsService {
  readonly events = new Subject<LiveEvent>();
  readonly closed = new Subject<number>();

  publish(event: LiveEvent) {
    this.events.next(event);
  }

  closeUser(userId: number) {
    this.closed.next(userId);
  }
}
