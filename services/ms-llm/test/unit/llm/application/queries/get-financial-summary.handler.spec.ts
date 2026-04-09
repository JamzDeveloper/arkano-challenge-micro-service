import { GetFinancialSummaryHandler } from '@/llm/application/queries/v1/handlers/get-financial-summary.handler';
import { GetFinancialSummaryQuery } from '@/llm/application/queries/v1/get-financial-summary.query';
import { LlmProvider } from '@/llm/domain/contracts/llm-provider';
import { ok, err } from 'neverthrow';
import { InternalServerErrorException } from '@nestjs/common';

describe('GetFinancialSummaryHandler', () => {
  let handler: GetFinancialSummaryHandler;
  let llmProvider: jest.Mocked<LlmProvider>;

  beforeEach(() => {
    llmProvider = {
      generateExplanation: jest.fn(),
      generateSummary: jest.fn(),
    } as unknown as jest.Mocked<LlmProvider>;

    handler = new GetFinancialSummaryHandler(llmProvider);
  });

  it('should return a financial summary', async () => {
    llmProvider.generateSummary.mockResolvedValue(ok('Resumen financiero de la cuenta'));

    const query = new GetFinancialSummaryQuery('account-123');
    const result = await handler.execute(query);

    expect(result.accountId).toBe('account-123');
    expect(result.summary).toBe('Resumen financiero de la cuenta');
    expect(result.generatedAt).toBeInstanceOf(Date);
  });

  it('should throw InternalServerErrorException when LLM provider fails', async () => {
    llmProvider.generateSummary.mockResolvedValue(err(new Error('LLM failed')));

    const query = new GetFinancialSummaryQuery('account-123');

    await expect(handler.execute(query)).rejects.toThrow(InternalServerErrorException);
  });
});
