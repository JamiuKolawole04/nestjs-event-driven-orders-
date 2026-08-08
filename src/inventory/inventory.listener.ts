import { Injectable, Logger } from '@nestjs/common';

import { OnEvent } from '@nestjs/event-emitter';
import { OrderCreatedEvent } from '../orders/events/order-created.event';
import { ORDER_EVENTS } from '../orders/events/order-events.constants';
import { safeListener } from 'src/common/utils/safe-listener.util';

@Injectable()
export class InventoryListener {
  private readonly logger = new Logger(InventoryListener.name);

  @OnEvent(ORDER_EVENTS.CREATED)
  async handleOrderCreated(event: OrderCreatedEvent) {
    await safeListener(InventoryListener.name, ORDER_EVENTS.CREATED, () => {
      this.logger.log(
        `Reserving stock for order ${event.orderId} (${event.items.length} item(s))`,
      );

      // throw new Error(`Inventory service unavailable: connection refused`);

      for (const item of event.items) {
        this.logger.log(
          `  → reserved ${item.quantity}x product ${item.productId}`,
        );
      }

      this.logger.log(`Stock reservation complete for order ${event.orderId}`);
    });
  }
}
