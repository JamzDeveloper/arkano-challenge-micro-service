import { DomainException } from './domain.exception';

export class ExplanationNotFoundError extends DomainException {
  constructor(transactionId: string) {
    super(`Explanation for transaction ${transactionId} not found`);
  }
}
