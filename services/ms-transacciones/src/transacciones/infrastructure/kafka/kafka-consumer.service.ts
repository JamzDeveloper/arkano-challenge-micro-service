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
import { AccountOwnershipRepository } from '../../domain/repositories/account-ownership.repository';
import { CompleteTransactionCommand } from '../../application/commands/v1/complete-transaction.command';
import { RejectTransactionCommand } from '../../application/commands/v1/reject-transaction.command';
import { TransactionResultPayload, AccountCreatedPayload } from './payloads';

@Injectable()
export class KafkaConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerService.name);
  private consumer: Consumer | null = null;

  constructor(
    private readonly commandBus: CommandBus,
    private readonly processedEventRepository: ProcessedEventRepository,
    private readonly accountOwnershipRepository: AccountOwnershipRepository,
  ) {}

  async onModuleInit(): Promise<void> {
    const brokers = process.env.KAFKA_BROKERS;
    if (!brokers) {
      this.logger.warn('KAFKA_BROKERS not set — Kafka consumer disabled');
      return;
    }

    const kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'ms-transacciones',
      brokers: brokers.split(','),
    });

    this.consumer = kafka.consumer({
      groupId: process.env.KAFKA_GROUP_ID || 'ms-transacciones-group',
    });

    try {
      await this.consumer.connect();
      await this.consumer.subscribe({
        topics: ['transaction-result', 'account-created'],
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
        'Kafka consumer started — subscribed to: transaction-result, account-created',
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
      case 'transaction-result':
        await this.handleTransactionResult(raw as KafkaEvent<TransactionResultPayload>);
        break;
      case 'account-created':
        await this.handleAccountCreated(raw as KafkaEvent<AccountCreatedPayload>);
        break;
    }

    // Mark event as processed
    await this.processedEventRepository.save(eventId, eventType);
  }

  private async handleTransactionResult(
    event: KafkaEvent<TransactionResultPayload>,
  ): Promise<void> {
    const payload = event.payload;

    if (payload.success) {
      await this.commandBus.execute(
        new CompleteTransactionCommand(payload.transactionId),
      );
    } else {
      await this.commandBus.execute(
        new RejectTransactionCommand(
          payload.transactionId,
          payload.reason || 'Transaction rejected',
        ),
      );
    }
  }

  private async handleAccountCreated(
    event: KafkaEvent<AccountCreatedPayload>,
  ): Promise<void> {
    const payload = event.payload;
    await this.accountOwnershipRepository.save(
      payload.accountId,
      payload.clientId,
    );
  }
}
