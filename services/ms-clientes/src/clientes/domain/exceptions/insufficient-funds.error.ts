import { DomainException } from './domain.exception';

export class InsufficientFundsError extends DomainException {
  constructor() {
    super('Insufficient funds for this operation');
  }
}
