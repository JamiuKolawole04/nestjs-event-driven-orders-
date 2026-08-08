import { Module } from '@nestjs/common';

import { NotificationsListener } from './notifications.listener';
import { NotificationsProcessor } from './notifications.processor';

@Module({
  providers: [NotificationsListener, NotificationsProcessor],
})
export class NotificationsModule {}
