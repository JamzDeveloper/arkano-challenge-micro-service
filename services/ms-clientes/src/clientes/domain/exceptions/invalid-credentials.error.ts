import { DomainException } from './domain.exception';

export class InvalidCredentialsError extends DomainException {
  constructor() {
    super('Invalid email or password');
  }
}
