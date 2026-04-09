import { DomainException } from './domain.exception';

export class InvalidAmountError extends DomainException {
  constructor() {
    super('Amount must be greater than zero');
  }
}
