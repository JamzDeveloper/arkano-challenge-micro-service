import { Result } from 'neverthrow';
import { Transaction } from '../entities/transaction.entity';

export abstract class TransactionRepository {
  abstract findById(id: string): Promise<Result<Transaction | null, Error>>;
  abstract findByAccountId(accountId: string): Promise<Result<Transaction[], Error>>;
  abstract save(transaction: Transaction): Promise<Result<void, Error>>;
}
