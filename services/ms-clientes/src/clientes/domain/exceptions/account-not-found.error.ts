import { DomainException } from './domain.exception';

export class AccountNotFoundError extends DomainException {
  constructor(accountId: string) {
    super(`Account not found: ${accountId}`);
  }
}
