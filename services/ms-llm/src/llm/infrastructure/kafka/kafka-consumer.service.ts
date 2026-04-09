import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { Kafka, Consumer } from 'kafkajs';
import { KafkaEvent } from '../../../shared/infrastructure/kafka';
import { ProcessedEventRepository } from '../../domain/repositories/processed-event.repository';
import { GenerateTransactionExplanationCommand } from '../../application/commands/v1/generate-transaction-explanation.command';
import { GenerateRejectionExplanationCommand } from '../../application/commands/v1/generate-rejection-explanation.command';
import {
  TransactionCompletedPayload,
  TransactionRejectedPayload,
} from './payloads';

@Injectable()
export class KafkaConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerService.name);
  private consumer: Consumer | null = null;

  constructor(
    private readonly commandBus: CommandBus,
    private readonly processedEventRepository: ProcessedEventRepository,
  ) {}

  async onModuleInit(): Promise<void> {
    const brokers = process.env.KAFKA_BROKERS;
    if (!brokers) {
      this.logger.warn('KAFKA_BROKERS not set — Kafka consumer disabled');
      return;
    }

    const kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'ms-llm',
      brokers: brokers.split(','),
    });

    this.consumer = kafka.consumer({
      groupId: process.env.KAFKA_GROUP_ID || 'ms-llm-group',
    });

    try {
      await this.consumer.connect();
      await this.consumer.subscribe({
        topics: ['transaction-completed', 'transaction-rejected'],
        fromBeginning: false,
      });

      await this.consumer.run({
        eachMessage: async ({ topic, message }) => {
          try {
            await this.handleMessage(topic, message);
          } catch (error) {
            this.logger.error(
              `Error processing message from ${topic}: ${error}`,
            );
          }
        },
      });

      this.logger.log(
        'Kafka consumer started — subscribed to: transaction-completed, transaction-rejected',
      );
    } catch (error) {
      this.logger.error('Failed to start Kafka consumer', error);
      this.consumer = null;
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.consumer) {
      await this.consumer.disconnect();
      this.logger.log('Kafka consumer disconnected');
    }
  }

  private async handleMessage(topic: string, message: any): Promise<void> {
    if (!message.value) return;

    const raw = JSON.parse(message.value.toString());
    const eventId: string = raw.eventId;
    const eventType: string = raw.eventType;

    // Idempotency check
    const existsResult = await this.processedEventRepository.exists(eventId);
    if (existsResult.isOk() && existsResult.value) {
      this.logger.debug(`Event ${eventId} already processed — skipping`);
      return;
    }

    switch (topic) {
      case 'transaction-completed':
        await this.handleTransactionCompleted(
          raw as KafkaEvent<TransactionCompletedPayload>,
        );
        break;
      case 'transaction-rejected':
        await this.handleTransactionRejected(
          raw as KafkaEvent<TransactionRejectedPayload>,
        );
        break;
    }

    // Mark event as processed
    await this.processedEventRepository.save(eventId, eventType);
  }

  private async handleTransactionCompleted(
    event: KafkaEvent<TransactionCompletedPayload>,
  ): Promise<void> {
    const payload = event.payload;
    await this.commandBus.execute(
      new GenerateTransactionExplanationCommand(
        payload.transactionId,
        payload.type,
        payload.amount,
        payload.sourceAccountId,
        payload.targetAccountId,
        'COMPLETED',
      ),
    );
  }

  private async handleTransactionRejected(
    event: KafkaEvent<TransactionRejectedPayload>,
  ): Promise<void> {
    const payload = event.payload;
    await this.commandBus.execute(
      new GenerateRejectionExplanationCommand(
        payload.transactionId,
        payload.type,
        payload.amount,
        payload.reason,
        'REJECTED',
      ),
    );
  }
}
