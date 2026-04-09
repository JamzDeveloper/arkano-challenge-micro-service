import { DomainException } from './domain.exception';

export class DuplicateEmailError extends DomainException {
  constructor(email: string) {
    super(`Email already registered: ${email}`);
  }
}
