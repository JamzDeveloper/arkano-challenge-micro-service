import { Result } from 'neverthrow';
import { Account } from '../entities/account.entity';

export abstract class AccountRepository {
  abstract findById(id: string): Promise<Result<Account | null, Error>>;
  abstract findByAccountNumber(accountNumber: string): Promise<Result<Account | null, Error>>;
  abstract findByClientId(clientId: string): Promise<Result<Account[], Error>>;
  abstract save(account: Account): Promise<Result<void, Error>>;
}
