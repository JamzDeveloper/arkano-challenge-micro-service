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
import { ProcessTransactionCommand } from '../../application/commands/v1/process-transaction.command';
import { TransactionRequestedPayload } from './payloads';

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
      clientId: process.env.KAFKA_CLIENT_ID || 'ms-clientes',
      brokers: brokers.split(','),
    });

    this.consumer = kafka.consumer({
      groupId: process.env.KAFKA_GROUP_ID || 'ms-clientes-group',
    });

    try {
      await this.consumer.connect();
      await this.consumer.subscribe({
        topic: 'transaction-requested',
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

      this.logger.log('Kafka consumer started — subscribed to: transaction-requested');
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

  private async handleMessage(_topic: string, message: any): Promise<void> {
    if (!message.value) return;

    const event: KafkaEvent<TransactionRequestedPayload> = JSON.parse(
      message.value.toString(),
    );

    // Idempotency check
    const existsResult = await this.processedEventRepository.exists(event.eventId);
    if (existsResult.isOk() && existsResult.value) {
      this.logger.debug(`Event ${event.eventId} already processed — skipping`);
      return;
    }

    const payload = event.payload;
    const command = new ProcessTransactionCommand(
      payload.transactionId,
      payload.type,
      payload.amount,
      payload.sourceAccountId,
      payload.targetAccountId,
      payload.clientId,
    );

    await this.commandBus.execute(command);

    // Mark event as processed
    await this.processedEventRepository.save(event.eventId, event.eventType);
  }
}
