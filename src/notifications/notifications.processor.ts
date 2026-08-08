import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

import { OrderCreatedEvent } from '../orders/events/order-created.event';
import { ORDER_EVENTS } from '../orders/events/order-events.constants';
import { QUEUE_NAMES } from '../queues/queues.constants';

@Processor(QUEUE_NAMES.NOTIFICATIONS)
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  async process(job: Job<OrderCreatedEvent, void, string>) {
    if (job.name !== ORDER_EVENTS.CREATED) {
      return;
    }

    const event = job.data;

    this.logger.log(
      `Sending confirmation email for order ${event.orderId} to user ${event.userId} [attempt ${job.attemptsMade + 1}]`,
    );

    this.logger.log(
      `Confirmation email queued for order ${event.orderId} — total: $${event.total.toFixed(2)}`,
    );

    await Promise.resolve(null);
  }
}
