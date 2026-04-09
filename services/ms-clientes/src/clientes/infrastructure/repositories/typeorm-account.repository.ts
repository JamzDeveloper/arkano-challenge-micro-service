import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Result, ok, err } from 'neverthrow';
import { AccountRepository } from '../../domain/repositories/account.repository';
import { Account } from '../../domain/entities/account.entity';
import { AccountOrmEntity } from '../persistence/account.orm-entity';

@Injectable()
export class TypeOrmAccountRepository extends AccountRepository {
  constructor(
    @InjectRepository(AccountOrmEntity)
    private readonly ormRepo: Repository<AccountOrmEntity>,
  ) {
    super();
  }

  async findById(id: string): Promise<Result<Account | null, Error>> {
    try {
      const entity = await this.ormRepo.findOneBy({ id });
      return ok(entity ? TypeOrmAccountRepository.toDomain(entity) : null);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async findByAccountNumber(accountNumber: string): Promise<Result<Account | null, Error>> {
    try {
      const entity = await this.ormRepo.findOneBy({ accountNumber });
      return ok(entity ? TypeOrmAccountRepository.toDomain(entity) : null);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async findByClientId(clientId: string): Promise<Result<Account[], Error>> {
    try {
      const entities = await this.ormRepo.findBy({ clientId });
      return ok(entities.map(TypeOrmAccountRepository.toDomain));
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async save(account: Account): Promise<Result<void, Error>> {
    try {
      const ormEntity = TypeOrmAccountRepository.toOrm(account);
      await this.ormRepo.save(ormEntity);
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  private static toDomain(entity: AccountOrmEntity): Account {
    return new Account({
      id: entity.id,
      accountNumber: entity.accountNumber,
      clientId: entity.clientId,
      balance: Number(entity.balance),
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  private static toOrm(account: Account): AccountOrmEntity {
    const entity = new AccountOrmEntity();
    entity.id = account.id;
    entity.accountNumber = account.accountNumber;
    entity.clientId = account.clientId;
    entity.balance = account.balance;
    entity.createdAt = account.createdAt;
    entity.updatedAt = account.updatedAt;
    return entity;
  }
}
