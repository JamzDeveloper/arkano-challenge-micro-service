import { DomainException } from './domain.exception';

export class InvalidTransactionStateError extends DomainException {
  constructor() {
    super('Transaction can only transition from PENDING state');
  }
}
