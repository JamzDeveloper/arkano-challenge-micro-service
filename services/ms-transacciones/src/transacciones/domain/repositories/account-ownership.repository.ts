import { Result } from 'neverthrow';

export interface AccountOwnership {
  accountId: string;
  clientId: string;
  syncedAt: Date;
}

export abstract class AccountOwnershipRepository {
  abstract findByAccountId(accountId: string): Promise<Result<AccountOwnership | null, Error>>;
  abstract save(accountId: string, clientId: string): Promise<Result<void, Error>>;
}
