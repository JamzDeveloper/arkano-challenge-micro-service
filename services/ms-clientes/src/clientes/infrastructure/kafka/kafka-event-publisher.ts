import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  EventPublisher,
  ClientCreatedPayload,
  AccountCreatedPayload,
  BalanceUpdatedPayload,
  TransactionResultPayload,
} from '../../application/services/event-publisher';
import {
  KafkaProducerService,
  KafkaEvent,
} from '../../../shared/infrastructure/kafka';

@Injectable()
export class KafkaEventPublisher extends EventPublisher {
  constructor(private readonly kafkaProducer: KafkaProducerService) {
    super();
  }

  async publishClientCreated(payload: ClientCreatedPayload): Promise<void> {
    const event: KafkaEvent<ClientCreatedPayload> = {
      eventId: uuidv4(),
      eventType: 'ClientCreated',
      timestamp: new Date().toISOString(),
      correlationId: uuidv4(),
      source: 'ms-clientes',
      payload,
    };
    await this.kafkaProducer.publish('client-created', event);
  }

  async publishAccountCreated(payload: AccountCreatedPayload): Promise<void> {
    const event: KafkaEvent<AccountCreatedPayload> = {
      eventId: uuidv4(),
      eventType: 'AccountCreated',
      timestamp: new Date().toISOString(),
      correlationId: uuidv4(),
      source: 'ms-clientes',
      payload,
    };
    await this.kafkaProducer.publish('account-created', event);
  }

  async publishBalanceUpdated(payload: BalanceUpdatedPayload): Promise<void> {
    const event: KafkaEvent<BalanceUpdatedPayload> = {
      eventId: uuidv4(),
      eventType: 'BalanceUpdated',
      timestamp: new Date().toISOString(),
      correlationId: uuidv4(),
      source: 'ms-clientes',
      payload,
    };
    await this.kafkaProducer.publish('balance-updated', event);
  }

  async publishTransactionResult(payload: TransactionResultPayload): Promise<void> {
    const event: KafkaEvent<TransactionResultPayload> = {
      eventId: uuidv4(),
      eventType: 'TransactionResult',
      timestamp: new Date().toISOString(),
      correlationId: uuidv4(),
      source: 'ms-clientes',
      payload,
    };
    await this.kafkaProducer.publish('transaction-result', event);
  }
}
