import { DomainException } from './domain.exception';

export class LlmProviderError extends DomainException {
  constructor(message = 'LLM provider is unavailable') {
    super(message);
  }
}
