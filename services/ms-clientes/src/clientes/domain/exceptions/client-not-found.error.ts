import { DomainException } from './domain.exception';

export class ClientNotFoundError extends DomainException {
  constructor(clientId: string) {
    super(`Client not found: ${clientId}`);
  }
}
