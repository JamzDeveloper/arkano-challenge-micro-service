import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Result, ok, err } from 'neverthrow';
import { TransactionRepository } from '../../domain/repositories/transaction.repository';
import { Transaction, TransactionType, TransactionStatus } from '../../domain/entities/transaction.entity';
import { TransactionOrmEntity } from '../persistence/transaction.orm-entity';

@Injectable()
export class TypeOrmTransactionRepository extends TransactionRepository {
  constructor(
    @InjectRepository(TransactionOrmEntity)
    private readonly ormRepo: Repository<TransactionOrmEntity>,
  ) {
    super();
  }

  async findById(id: string): Promise<Result<Transaction | null, Error>> {
    try {
      const entity = await this.ormRepo.findOneBy({ id });
      return ok(entity ? TypeOrmTransactionRepository.toDomain(entity) : null);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async findByAccountId(accountId: string): Promise<Result<Transaction[], Error>> {
    try {
      const entities = await this.ormRepo.find({
        where: [
          { sourceAccountId: accountId },
          { targetAccountId: accountId },
        ],
        order: { createdAt: 'DESC' },
      });
      return ok(entities.map(TypeOrmTransactionRepository.toDomain));
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async save(transaction: Transaction): Promise<Result<void, Error>> {
    try {
      const ormEntity = TypeOrmTransactionRepository.toOrm(transaction);
      await this.ormRepo.save(ormEntity);
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  private static toDomain(entity: TransactionOrmEntity): Transaction {
    return new Transaction({
      id: entity.id,
      type: entity.type as TransactionType,
      amount: Number(entity.amount),
      sourceAccountId: entity.sourceAccountId ?? undefined,
      targetAccountId: entity.targetAccountId ?? undefined,
      clientId: entity.clientId,
      status: entity.status as TransactionStatus,
      rejectionReason: entity.rejectionReason ?? undefined,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  private static toOrm(transaction: Transaction): TransactionOrmEntity {
    const entity = new TransactionOrmEntity();
    entity.id = transaction.id;
    entity.type = transaction.type;
    entity.amount = transaction.amount;
    entity.sourceAccountId = transaction.sourceAccountId ?? null;
    entity.targetAccountId = transaction.targetAccountId ?? null;
    entity.clientId = transaction.clientId;
    entity.status = transaction.status;
    entity.rejectionReason = transaction.rejectionReason ?? null;
    entity.createdAt = transaction.createdAt;
    entity.updatedAt = transaction.updatedAt;
    return entity;
  }
}
