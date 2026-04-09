import { Injectable, Logger } from '@nestjs/common';
import {
  EventPublisher,
  ClientCreatedPayload,
  AccountCreatedPayload,
  BalanceUpdatedPayload,
  TransactionResultPayload,
} from './event-publisher';

@Injectable()
export class NoOpEventPublisher extends EventPublisher {
  private readonly logger = new Logger(NoOpEventPublisher.name);

  async publishClientCreated(payload: ClientCreatedPayload): Promise<void> {
    this.logger.debug(`[NoOp] ClientCreated: ${JSON.stringify(payload)}`);
  }

  async publishAccountCreated(payload: AccountCreatedPayload): Promise<void> {
    this.logger.debug(`[NoOp] AccountCreated: ${JSON.stringify(payload)}`);
  }

  async publishBalanceUpdated(payload: BalanceUpdatedPayload): Promise<void> {
    this.logger.debug(`[NoOp] BalanceUpdated: ${JSON.stringify(payload)}`);
  }

  async publishTransactionResult(payload: TransactionResultPayload): Promise<void> {
    this.logger.debug(`[NoOp] TransactionResult: ${JSON.stringify(payload)}`);
  }
}
