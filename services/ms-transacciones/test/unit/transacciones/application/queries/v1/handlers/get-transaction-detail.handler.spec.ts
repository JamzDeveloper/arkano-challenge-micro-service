import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { ok } from 'neverthrow';
import { GetTransactionDetailHandler } from '@/transacciones/application/queries/v1/handlers/get-transaction-detail.handler';
import { GetTransactionDetailQuery } from '@/transacciones/application/queries/v1/get-transaction-detail.query';
import { TransactionRepository } from '@/transacciones/domain/repositories/transaction.repository';
import { Transaction } from '@/transacciones/domain/entities/transaction.entity';

describe('GetTransactionDetailHandler', () => {
  let handler: GetTransactionDetailHandler;
  let transactionRepo: jest.Mocked<TransactionRepository>;

  beforeEach(() => {
    transactionRepo = {
      findById: jest.fn(),
      findByAccountId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<TransactionRepository>;

    handler = new GetTransactionDetailHandler(transactionRepo);
  });

  it('should return transaction detail for owner', async () => {
    const tx = new Transaction({
      id: 'tx-1',
      type: 'DEPOSIT',
      amount: 100,
      targetAccountId: 'acc-1',
      clientId: 'client-1',
      status: 'COMPLETED',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    transactionRepo.findById.mockResolvedValue(ok(tx));

    const result = await handler.execute(
      new GetTransactionDetailQuery('tx-1', 'client-1'),
    );

    expect(result.id).toBe('tx-1');
    expect(result.type).toBe('DEPOSIT');
    expect(result.amount).toBe(100);
    expect(result.clientId).toBe('client-1');
  });

  it('should throw NotFoundException when transaction not found', async () => {
    transactionRepo.findById.mockResolvedValue(ok(null));

    await expect(
      handler.execute(new GetTransactionDetailQuery('tx-999', 'client-1')),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException when client does not own transaction', async () => {
    const tx = new Transaction({
      id: 'tx-1',
      type: 'DEPOSIT',
      amount: 100,
      targetAccountId: 'acc-1',
      clientId: 'other-client',
      status: 'COMPLETED',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    transactionRepo.findById.mockResolvedValue(ok(tx));

    await expect(
      handler.execute(new GetTransactionDetailQuery('tx-1', 'client-1')),
    ).rejects.toThrow(ForbiddenException);
  });
});
