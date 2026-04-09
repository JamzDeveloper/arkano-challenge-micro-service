import { NotFoundException, ConflictException } from '@nestjs/common';
import { ok } from 'neverthrow';
import { RejectTransactionHandler } from '@/transacciones/application/commands/v1/handlers/reject-transaction.handler';
import { RejectTransactionCommand } from '@/transacciones/application/commands/v1/reject-transaction.command';
import { TransactionRepository } from '@/transacciones/domain/repositories/transaction.repository';
import { EventPublisher } from '@/transacciones/application/services/event-publisher';
import { Transaction } from '@/transacciones/domain/entities/transaction.entity';

describe('RejectTransactionHandler', () => {
  let handler: RejectTransactionHandler;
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

    handler = new RejectTransactionHandler(transactionRepo, eventPublisher);
  });

  it('should reject a PENDING transaction with reason', async () => {
    const tx = new Transaction({
      id: 'tx-1',
      type: 'WITHDRAWAL',
      amount: 500,
      sourceAccountId: 'acc-1',
      clientId: 'client-1',
      status: 'PENDING',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    transactionRepo.findById.mockResolvedValue(ok(tx));

    await handler.execute(new RejectTransactionCommand('tx-1', 'Insufficient funds'));

    expect(tx.status).toBe('REJECTED');
    expect(tx.rejectionReason).toBe('Insufficient funds');
    expect(transactionRepo.save).toHaveBeenCalledTimes(1);
    expect(eventPublisher.publishTransactionRejected).toHaveBeenCalledTimes(1);
  });

  it('should throw NotFoundException when transaction not found', async () => {
    transactionRepo.findById.mockResolvedValue(ok(null));

    await expect(
      handler.execute(new RejectTransactionCommand('tx-999', 'reason')),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw ConflictException when transaction is not PENDING', async () => {
    const tx = new Transaction({
      id: 'tx-1',
      type: 'WITHDRAWAL',
      amount: 500,
      sourceAccountId: 'acc-1',
      clientId: 'client-1',
      status: 'REJECTED',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    transactionRepo.findById.mockResolvedValue(ok(tx));

    await expect(
      handler.execute(new RejectTransactionCommand('tx-1', 'reason')),
    ).rejects.toThrow(ConflictException);
  });
});
