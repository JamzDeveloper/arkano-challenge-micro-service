import { DomainException } from './domain.exception';

export class DuplicateDocumentError extends DomainException {
  constructor(documentId: string) {
    super(`Document ID already registered: ${documentId}`);
  }
}
