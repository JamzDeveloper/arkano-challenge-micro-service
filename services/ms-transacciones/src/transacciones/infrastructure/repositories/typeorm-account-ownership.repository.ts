import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Result, ok, err } from 'neverthrow';
import { AccountOwnershipRepository, AccountOwnership } from '../../domain/repositories/account-ownership.repository';
import { AccountOwnershipOrmEntity } from '../persistence/account-ownership.orm-entity';

@Injectable()
export class TypeOrmAccountOwnershipRepository extends AccountOwnershipRepository {
  constructor(
    @InjectRepository(AccountOwnershipOrmEntity)
    private readonly ormRepo: Repository<AccountOwnershipOrmEntity>,
  ) {
    super();
  }

  async findByAccountId(accountId: string): Promise<Result<AccountOwnership | null, Error>> {
    try {
      const entity = await this.ormRepo.findOneBy({ accountId });
      if (!entity) return ok(null);
      return ok({
        accountId: entity.accountId,
        clientId: entity.clientId,
        syncedAt: entity.syncedAt,
      });
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async save(accountId: string, clientId: string): Promise<Result<void, Error>> {
    try {
      const entity = new AccountOwnershipOrmEntity();
      entity.accountId = accountId;
      entity.clientId = clientId;
      entity.syncedAt = new Date();
      await this.ormRepo.save(entity);
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }
}
