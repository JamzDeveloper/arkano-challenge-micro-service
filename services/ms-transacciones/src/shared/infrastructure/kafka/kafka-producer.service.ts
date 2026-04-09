import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';
import { KafkaEvent } from './kafka-event.interface';

@Injectable()
export class KafkaProducerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(KafkaProducerService.name);
  private producer: Producer | null = null;
  private readonly maxRetries = 3;
  private readonly baseDelay = 100;

  async onModuleInit(): Promise<void> {
    const brokers = process.env.KAFKA_BROKERS;
    if (!brokers) {
      this.logger.warn('KAFKA_BROKERS not set — Kafka producer disabled');
      return;
    }

    const kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || 'ms-transacciones',
      brokers: brokers.split(','),
    });

    this.producer = kafka.producer();
    try {
      await this.producer.connect();
      this.logger.log('Kafka producer connected');
    } catch (error) {
      this.logger.error('Failed to connect Kafka producer', error);
      this.producer = null;
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.producer) {
      await this.producer.disconnect();
      this.logger.log('Kafka producer disconnected');
    }
  }

  async publish<T>(topic: string, event: KafkaEvent<T>): Promise<void> {
    if (!this.producer) {
      this.logger.debug(`Kafka producer not available — skipping publish to ${topic}`);
      return;
    }

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        await this.producer.send({
          topic,
          messages: [
            {
              key: event.eventId,
              value: JSON.stringify(event),
            },
          ],
        });
        this.logger.debug(`Published event ${event.eventType} to ${topic}`);
        return;
      } catch (error) {
        const delay = this.baseDelay * Math.pow(2, attempt - 1);
        this.logger.warn(
          `Publish attempt ${attempt}/${this.maxRetries} to ${topic} failed, retrying in ${delay}ms`,
        );
        if (attempt < this.maxRetries) {
          await this.sleep(delay);
        } else {
          this.logger.error(
            `Failed to publish to ${topic} after ${this.maxRetries} attempts`,
            error,
          );
        }
      }
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
