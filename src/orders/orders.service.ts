import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
// import { EventEmitter2 } from '@nestjs/event-emitter';
import { Queue } from 'bullmq';

import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from './entities/order.entity';
import { ORDER_EVENTS } from './events/order-events.constants';
import { OrderCreatedEvent } from './events/order-created.event';
import { InjectQueue } from '@nestjs/bullmq';
import { QUEUE_NAMES } from 'src/queues/queues.constants';

const JOB_OPTIONS = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
  removeOnComplete: 1000,
  removeOnFail: false,
};

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  private readonly orders: Order[] = [];

  constructor(
    @InjectQueue(QUEUE_NAMES.INVENTORY)
    private readonly inventoryQueue: Queue,
    @InjectQueue(QUEUE_NAMES.NOTIFICATIONS)
    private readonly notificationsQueue: Queue,
    @InjectQueue(QUEUE_NAMES.PAYMENTS)
    private readonly paymentsQueue: Queue,
  ) {}

  async create(dto: CreateOrderDto) {
    const total = dto.items.reduce(
      (sum, item) => sum + item.quantity + item.unitPrice,
      0,
    );

    const order: Order = {
      id: randomUUID(),
      userId: dto.userId,
      items: dto.items,
      total,
      status: 'pending',
      createdAt: new Date(),
    };

    this.orders.push(order);

    this.logger.log(`Order ${order.id} created for user ${order.userId}`);

    // this.eventEmitter.emit(
    //   ORDER_EVENTS.CREATED,
    //   new OrderCreatedEvent(order.id, order.userId, order.items, order.total),
    // );

    const event = new OrderCreatedEvent(
      order.id,
      order.userId,
      order.items,
      order.total,
    );

    await Promise.all([
      this.inventoryQueue.add(ORDER_EVENTS.CREATED, event, JOB_OPTIONS),
      this.notificationsQueue.add(ORDER_EVENTS.CREATED, event, JOB_OPTIONS),
      this.paymentsQueue.add(ORDER_EVENTS.CREATED, event, JOB_OPTIONS),
    ]);

    return order;
  }

  findOne(id: string): Order | undefined {
    return this.orders.find((order) => order.id === id);
  }

  findAll(): Order[] {
    return this.orders;
  }
}
