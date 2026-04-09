import { GenerateTransactionExplanationHandler } from '@/llm/application/commands/v1/handlers/generate-transaction-explanation.handler';
import { GenerateTransactionExplanationCommand } from '@/llm/application/commands/v1/generate-transaction-explanation.command';
import { LlmProvider } from '@/llm/domain/contracts/llm-provider';
import { ExplanationRepository } from '@/llm/domain/repositories/explanation.repository';
import { ok, err } from 'neverthrow';
import { InternalServerErrorException } from '@nestjs/common';

describe('GenerateTransactionExplanationHandler', () => {
  let handler: GenerateTransactionExplanationHandler;
  let llmProvider: jest.Mocked<LlmProvider>;
  let explanationRepository: jest.Mocked<ExplanationRepository>;

  beforeEach(() => {
    llmProvider = {
      generateExplanation: jest.fn(),
      generateSummary: jest.fn(),
    } as unknown as jest.Mocked<LlmProvider>;

    explanationRepository = {
      findByTransactionId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<ExplanationRepository>;

    handler = new GenerateTransactionExplanationHandler(llmProvider, explanationRepository);
  });

  it('should generate and save an explanation for a completed transaction', async () => {
    llmProvider.generateExplanation.mockResolvedValue(ok('Explanation text'));
    explanationRepository.save.mockResolvedValue(ok(undefined));

    const command = new GenerateTransactionExplanationCommand(
      'tx-123',
      'DEPOSIT',
      100.0,
      undefined,
      'account-456',
      'COMPLETED',
    );

    await handler.execute(command);

    expect(llmProvider.generateExplanation).toHaveBeenCalledTimes(1);
    expect(explanationRepository.save).toHaveBeenCalledTimes(1);

    const savedExplanation = explanationRepository.save.mock.calls[0][0];
    expect(savedExplanation.transactionId).toBe('tx-123');
    expect(savedExplanation.transactionType).toBe('DEPOSIT');
    expect(savedExplanation.eventType).toBe('COMPLETED');
    expect(savedExplanation.explanationText).toBe('Explanation text');
  });

  it('should throw InternalServerErrorException when LLM provider fails', async () => {
    llmProvider.generateExplanation.mockResolvedValue(err(new Error('LLM failed')));

    const command = new GenerateTransactionExplanationCommand(
      'tx-123',
      'DEPOSIT',
      100.0,
      undefined,
      'account-456',
      'COMPLETED',
    );

    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
  });

  it('should throw InternalServerErrorException when save fails', async () => {
    llmProvider.generateExplanation.mockResolvedValue(ok('Explanation text'));
    explanationRepository.save.mockResolvedValue(err(new Error('DB error')));

    const command = new GenerateTransactionExplanationCommand(
      'tx-123',
      'DEPOSIT',
      100.0,
      undefined,
      'account-456',
      'COMPLETED',
    );

    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
  });
});
