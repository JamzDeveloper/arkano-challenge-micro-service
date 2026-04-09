import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  EventPublisher,
  TransactionRequestedPayload,
  TransactionCompletedPayload,
  TransactionRejectedPayload,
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

  async publishTransactionRequested(payload: TransactionRequestedPayload): Promise<void> {
    const event: KafkaEvent<TransactionRequestedPayload> = {
      eventId: uuidv4(),
      eventType: 'TransactionRequested',
      timestamp: new Date().toISOString(),
      correlationId: uuidv4(),
      source: 'ms-transacciones',
      payload,
    };
    await this.kafkaProducer.publish('transaction-requested', event);
  }

  async publishTransactionCompleted(payload: TransactionCompletedPayload): Promise<void> {
    const event: KafkaEvent<TransactionCompletedPayload> = {
      eventId: uuidv4(),
      eventType: 'TransactionCompleted',
      timestamp: new Date().toISOString(),
      correlationId: uuidv4(),
      source: 'ms-transacciones',
      payload,
    };
    await this.kafkaProducer.publish('transaction-completed', event);
  }

  async publishTransactionRejected(payload: TransactionRejectedPayload): Promise<void> {
    const event: KafkaEvent<TransactionRejectedPayload> = {
      eventId: uuidv4(),
      eventType: 'TransactionRejected',
      timestamp: new Date().toISOString(),
      correlationId: uuidv4(),
      source: 'ms-transacciones',
      payload,
    };
    await this.kafkaProducer.publish('transaction-rejected', event);
  }
}
