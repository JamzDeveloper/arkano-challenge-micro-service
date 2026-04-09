import { ForbiddenException } from '@nestjs/common';
import { ok } from 'neverthrow';
import { GetTransactionsByAccountHandler } from '@/transacciones/application/queries/v1/handlers/get-transactions-by-account.handler';
import { GetTransactionsByAccountQuery } from '@/transacciones/application/queries/v1/get-transactions-by-account.query';
import { TransactionRepository } from '@/transacciones/domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '@/transacciones/domain/repositories/account-ownership.repository';
import { Transaction } from '@/transacciones/domain/entities/transaction.entity';

describe('GetTransactionsByAccountHandler', () => {
  let handler: GetTransactionsByAccountHandler;
  let transactionRepo: jest.Mocked<TransactionRepository>;
  let ownershipRepo: jest.Mocked<AccountOwnershipRepository>;

  beforeEach(() => {
    transactionRepo = {
      findById: jest.fn(),
      findByAccountId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<TransactionRepository>;

    ownershipRepo = {
      findByAccountId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<AccountOwnershipRepository>;

    handler = new GetTransactionsByAccountHandler(transactionRepo, ownershipRepo);
  });

  it('should return transactions for owned account', async () => {
    ownershipRepo.findByAccountId.mockResolvedValue(
      ok({ accountId: 'acc-1', clientId: 'client-1', syncedAt: new Date() }),
    );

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
    transactionRepo.findByAccountId.mockResolvedValue(ok([tx]));

    const result = await handler.execute(
      new GetTransactionsByAccountQuery('acc-1', 'client-1'),
    );

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('tx-1');
    expect(result[0].type).toBe('DEPOSIT');
    expect(result[0].amount).toBe(100);
    expect(result[0].status).toBe('COMPLETED');
  });

  it('should throw ForbiddenException when client does not own account', async () => {
    ownershipRepo.findByAccountId.mockResolvedValue(
      ok({ accountId: 'acc-1', clientId: 'other-client', syncedAt: new Date() }),
    );

    await expect(
      handler.execute(new GetTransactionsByAccountQuery('acc-1', 'client-1')),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException when ownership not found', async () => {
    ownershipRepo.findByAccountId.mockResolvedValue(ok(null));

    await expect(
      handler.execute(new GetTransactionsByAccountQuery('acc-1', 'client-1')),
    ).rejects.toThrow(ForbiddenException);
  });
});
