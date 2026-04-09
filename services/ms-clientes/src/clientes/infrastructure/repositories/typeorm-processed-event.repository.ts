import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Result, ok, err } from 'neverthrow';
import { ProcessedEventRepository } from '../../domain/repositories/processed-event.repository';
import { ProcessedEventOrmEntity } from '../persistence/processed-event.orm-entity';

@Injectable()
export class TypeOrmProcessedEventRepository extends ProcessedEventRepository {
  constructor(
    @InjectRepository(ProcessedEventOrmEntity)
    private readonly ormRepo: Repository<ProcessedEventOrmEntity>,
  ) {
    super();
  }

  async exists(eventId: string): Promise<Result<boolean, Error>> {
    try {
      const count = await this.ormRepo.countBy({ eventId });
      return ok(count > 0);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async save(eventId: string, eventType: string): Promise<Result<void, Error>> {
    try {
      const entity = new ProcessedEventOrmEntity();
      entity.eventId = eventId;
      entity.eventType = eventType;
      entity.processedAt = new Date();
      await this.ormRepo.save(entity);
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }
}
