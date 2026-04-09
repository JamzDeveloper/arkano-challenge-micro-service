import { NotFoundException, ConflictException } from '@nestjs/common';
import { ok } from 'neverthrow';
import { CompleteTransactionHandler } from '@/transacciones/application/commands/v1/handlers/complete-transaction.handler';
import { CompleteTransactionCommand } from '@/transacciones/application/commands/v1/complete-transaction.command';
import { TransactionRepository } from '@/transacciones/domain/repositories/transaction.repository';
import { EventPublisher } from '@/transacciones/application/services/event-publisher';
import { Transaction } from '@/transacciones/domain/entities/transaction.entity';

describe('CompleteTransactionHandler', () => {
  let handler: CompleteTransactionHandler;
  let transactionRepo: jest.Mocked<TransactionRepository>;
  let eventPublisher: jest.Mocked<EventPublisher>;

  beforeEach(() => {
    transactionRepo = {
      findById: jest.fn(),
      findByAccountId: jest.fn(),
      save: jest.fn().mockResolvedValue(ok(undefined)),
    } as unknown as jest.Mocked<TransactionRepository>;

    eventPublisher = {
      publishTransactionRequested: jest.fn().mockResolvedValue(undefined),
      publishTransactionCompleted: jest.fn().mockResolvedValue(undefined),
      publishTransactionRejected: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<EventPublisher>;

    handler = new CompleteTransactionHandler(transactionRepo, eventPublisher);
  });

  it('should complete a PENDING transaction', async () => {
    const tx = new Transaction({
      id: 'tx-1',
      type: 'DEPOSIT',
      amount: 100,
      targetAccountId: 'acc-1',
      clientId: 'client-1',
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    transactionRepo.findById.mockResolvedValue(ok(tx));

    await handler.execute(new CompleteTransactionCommand('tx-1'));

    expect(tx.status).toBe('COMPLETED');
    expect(transactionRepo.save).toHaveBeenCalledTimes(1);
    expect(eventPublisher.publishTransactionCompleted).toHaveBeenCalledTimes(1);
  });

  it('should throw NotFoundException when transaction not found', async () => {
    transactionRepo.findById.mockResolvedValue(ok(null));

    await expect(
      handler.execute(new CompleteTransactionCommand('tx-999')),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw ConflictException when transaction is not PENDING', async () => {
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

    await expect(
      handler.execute(new CompleteTransactionCommand('tx-1')),
    ).rejects.toThrow(ConflictException);
  });
});
