import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ok } from 'neverthrow';
import { CreateTransferHandler } from '@/transacciones/application/commands/v1/handlers/create-transfer.handler';
import { CreateTransferCommand } from '@/transacciones/application/commands/v1/create-transfer.command';
import { TransactionRepository } from '@/transacciones/domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '@/transacciones/domain/repositories/account-ownership.repository';
import { EventPublisher } from '@/transacciones/application/services/event-publisher';

describe('CreateTransferHandler', () => {
  let handler: CreateTransferHandler;
  let transactionRepo: jest.Mocked<TransactionRepository>;
  let accountOwnershipRepo: jest.Mocked<AccountOwnershipRepository>;
  let eventPublisher: jest.Mocked<EventPublisher>;

  beforeEach(() => {
    transactionRepo = {
      findById: jest.fn(),
      findByAccountId: jest.fn(),
      save: jest.fn().mockResolvedValue(ok(undefined)),
    } as unknown as jest.Mocked<TransactionRepository>;

    accountOwnershipRepo = {
      findByAccountId: jest.fn().mockImplementation((accountId: string) => {
        if (accountId === 'source-acc') return Promise.resolve(ok({ accountId: 'source-acc', clientId: 'client-1', syncedAt: new Date() }));
        if (accountId === 'target-acc') return Promise.resolve(ok({ accountId: 'target-acc', clientId: 'client-2', syncedAt: new Date() }));
        return Promise.resolve(ok(null));
      }),
      save: jest.fn().mockResolvedValue(ok(undefined)),
    } as unknown as jest.Mocked<AccountOwnershipRepository>;

    eventPublisher = {
      publishTransactionRequested: jest.fn().mockResolvedValue(undefined),
      publishTransactionCompleted: jest.fn().mockResolvedValue(undefined),
      publishTransactionRejected: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<EventPublisher>;

    handler = new CreateTransferHandler(transactionRepo, accountOwnershipRepo, eventPublisher);
  });

  it('should create a transfer transaction and publish event', async () => {
    const command = new CreateTransferCommand('source-acc', 'target-acc', 200, 'client-1');
    const result = await handler.execute(command);

    expect(result.type).toBe('TRANSFER');
    expect(result.amount).toBe(200);
    expect(result.status).toBe('PENDING');
    expect(result.sourceAccountId).toBe('source-acc');
    expect(result.targetAccountId).toBe('target-acc');
    expect(transactionRepo.save).toHaveBeenCalledTimes(1);
    expect(eventPublisher.publishTransactionRequested).toHaveBeenCalledTimes(1);
  });

  it('should throw BadRequestException for same source and target', async () => {
    accountOwnershipRepo.findByAccountId.mockResolvedValue(ok({ accountId: 'acc-1', clientId: 'client-1', syncedAt: new Date() }));
    const command = new CreateTransferCommand('acc-1', 'acc-1', 100, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });

  it('should throw ForbiddenException when source account does not belong to client', async () => {
    accountOwnershipRepo.findByAccountId.mockResolvedValue(ok({ accountId: 'source-acc', clientId: 'other-client', syncedAt: new Date() }));
    const command = new CreateTransferCommand('source-acc', 'target-acc', 100, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(ForbiddenException);
  });

  it('should throw BadRequestException when target account does not exist', async () => {
    accountOwnershipRepo.findByAccountId.mockImplementation((accountId: string) => {
      if (accountId === 'source-acc') return Promise.resolve(ok({ accountId: 'source-acc', clientId: 'client-1', syncedAt: new Date() }));
      return Promise.resolve(ok(null));
    });
    const command = new CreateTransferCommand('source-acc', 'nonexistent', 100, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException for invalid amount', async () => {
    const command = new CreateTransferCommand('source-acc', 'target-acc', 0, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow();
  });
});
