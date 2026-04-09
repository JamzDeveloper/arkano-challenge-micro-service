import { DomainException } from './domain.exception';

export class TransactionNotFoundError extends DomainException {
  constructor(id: string) {
    super(`Transaction ${id} not found`);
  }
}
