import { DomainException } from './domain.exception';

export class SameAccountTransferError extends DomainException {
  constructor() {
    super('Source and target accounts must be different for transfers');
  }
}
