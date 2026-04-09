import { Result } from 'neverthrow';

export abstract class LlmProvider {
  abstract generateExplanation(prompt: string): Promise<Result<string, Error>>;
  abstract generateSummary(prompt: string): Promise<Result<string, Error>>;
}
