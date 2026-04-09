import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Result, ok, err } from 'neverthrow';
import { ExplanationRepository } from '../../domain/repositories/explanation.repository';
import { Explanation, ExplanationEventType } from '../../domain/entities/explanation.entity';
import { ExplanationOrmEntity } from '../persistence/explanation.orm-entity';

@Injectable()
export class TypeOrmExplanationRepository extends ExplanationRepository {
  constructor(
    @InjectRepository(ExplanationOrmEntity)
    private readonly ormRepo: Repository<ExplanationOrmEntity>,
  ) {
    super();
  }

  async findByTransactionId(transactionId: string): Promise<Result<Explanation | null, Error>> {
    try {
      const entity = await this.ormRepo.findOneBy({ transactionId });
      return ok(entity ? TypeOrmExplanationRepository.toDomain(entity) : null);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async save(explanation: Explanation): Promise<Result<void, Error>> {
    try {
      const ormEntity = TypeOrmExplanationRepository.toOrm(explanation);
      await this.ormRepo.save(ormEntity);
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  private static toDomain(entity: ExplanationOrmEntity): Explanation {
    return new Explanation({
      id: entity.id,
      transactionId: entity.transactionId,
      transactionType: entity.transactionType,
      explanationText: entity.explanationText,
      eventType: entity.eventType as ExplanationEventType,
      createdAt: entity.createdAt,
    });
  }

  private static toOrm(explanation: Explanation): ExplanationOrmEntity {
    const entity = new ExplanationOrmEntity();
    entity.id = explanation.id;
    entity.transactionId = explanation.transactionId;
    entity.transactionType = explanation.transactionType;
    entity.explanationText = explanation.explanationText;
    entity.eventType = explanation.eventType;
    entity.createdAt = explanation.createdAt;
    return entity;
  }
}
