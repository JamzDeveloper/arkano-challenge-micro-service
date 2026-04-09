import { Result } from 'neverthrow';
import { Explanation } from '../entities/explanation.entity';

export abstract class ExplanationRepository {
  abstract findByTransactionId(transactionId: string): Promise<Result<Explanation | null, Error>>;
  abstract save(explanation: Explanation): Promise<Result<void, Error>>;
}
