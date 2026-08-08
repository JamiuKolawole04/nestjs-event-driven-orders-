import { Module } from '@nestjs/common';

import { InventoryListener } from './inventory.listener';
import { InventoryProcessor } from './inventory.processor';

@Module({
  providers: [InventoryListener, InventoryProcessor],
})
export class InventoryModule {}
