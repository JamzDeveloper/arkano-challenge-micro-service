import { GetTransactionExplanationHandler } from '@/llm/application/queries/v1/handlers/get-transaction-explanation.handler';
import { GetTransactionExplanationQuery } from '@/llm/application/queries/v1/get-transaction-explanation.query';
import { ExplanationRepository } from '@/llm/domain/repositories/explanation.repository';
import { Explanation } from '@/llm/domain/entities/explanation.entity';
import { ok, err } from 'neverthrow';
import { NotFoundException, InternalServerErrorException } from '@nestjs/common';

describe('GetTransactionExplanationHandler', () => {
  let handler: GetTransactionExplanationHandler;
  let explanationRepository: jest.Mocked<ExplanationRepository>;

  beforeEach(() => {
    explanationRepository = {
      findByTransactionId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<ExplanationRepository>;

    handler = new GetTransactionExplanationHandler(explanationRepository);
  });

  it('should return explanation when found', async () => {
    const explanation = new Explanation({
      id: 'exp-1',
      transactionId: 'tx-123',
      transactionType: 'DEPOSIT',
      explanationText: 'Se realizó un depósito',
      eventType: 'COMPLETED',
      createdAt: new Date('2024-01-01'),
    });

    explanationRepository.findByTransactionId.mockResolvedValue(ok(explanation));

    const query = new GetTransactionExplanationQuery('tx-123');
    const result = await handler.execute(query);

    expect(result.id).toBe('exp-1');
    expect(result.transactionId).toBe('tx-123');
    expect(result.transactionType).toBe('DEPOSIT');
    expect(result.explanationText).toBe('Se realizó un depósito');
    expect(result.eventType).toBe('COMPLETED');
  });

  it('should throw NotFoundException when explanation not found', async () => {
    explanationRepository.findByTransactionId.mockResolvedValue(ok(null));

    const query = new GetTransactionExplanationQuery('tx-nonexistent');

    await expect(handler.execute(query)).rejects.toThrow(NotFoundException);
  });

  it('should throw InternalServerErrorException on repository error', async () => {
    explanationRepository.findByTransactionId.mockResolvedValue(err(new Error('DB error')));

    const query = new GetTransactionExplanationQuery('tx-123');

    await expect(handler.execute(query)).rejects.toThrow(InternalServerErrorException);
  });
});
