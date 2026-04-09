import { GenerateRejectionExplanationHandler } from '@/llm/application/commands/v1/handlers/generate-rejection-explanation.handler';
import { GenerateRejectionExplanationCommand } from '@/llm/application/commands/v1/generate-rejection-explanation.command';
import { LlmProvider } from '@/llm/domain/contracts/llm-provider';
import { ExplanationRepository } from '@/llm/domain/repositories/explanation.repository';
import { ok, err } from 'neverthrow';
import { InternalServerErrorException } from '@nestjs/common';

describe('GenerateRejectionExplanationHandler', () => {
  let handler: GenerateRejectionExplanationHandler;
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

    handler = new GenerateRejectionExplanationHandler(llmProvider, explanationRepository);
  });

  it('should generate and save a rejection explanation', async () => {
    llmProvider.generateExplanation.mockResolvedValue(ok('Rejection explanation'));
    explanationRepository.save.mockResolvedValue(ok(undefined));

    const command = new GenerateRejectionExplanationCommand(
      'tx-789',
      'WITHDRAWAL',
      500.0,
      'Insufficient funds',
      'REJECTED',
    );

    await handler.execute(command);

    expect(llmProvider.generateExplanation).toHaveBeenCalledTimes(1);
    expect(explanationRepository.save).toHaveBeenCalledTimes(1);

    const savedExplanation = explanationRepository.save.mock.calls[0][0];
    expect(savedExplanation.transactionId).toBe('tx-789');
    expect(savedExplanation.transactionType).toBe('WITHDRAWAL');
    expect(savedExplanation.eventType).toBe('REJECTED');
    expect(savedExplanation.explanationText).toBe('Rejection explanation');
  });

  it('should throw InternalServerErrorException when LLM provider fails', async () => {
    llmProvider.generateExplanation.mockResolvedValue(err(new Error('LLM failed')));

    const command = new GenerateRejectionExplanationCommand(
      'tx-789',
      'WITHDRAWAL',
      500.0,
      'Insufficient funds',
      'REJECTED',
    );

    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
  });

  it('should throw InternalServerErrorException when save fails', async () => {
    llmProvider.generateExplanation.mockResolvedValue(ok('Rejection explanation'));
    explanationRepository.save.mockResolvedValue(err(new Error('DB error')));

    const command = new GenerateRejectionExplanationCommand(
      'tx-789',
      'WITHDRAWAL',
      500.0,
      'Insufficient funds',
      'REJECTED',
    );

    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
  });
});
