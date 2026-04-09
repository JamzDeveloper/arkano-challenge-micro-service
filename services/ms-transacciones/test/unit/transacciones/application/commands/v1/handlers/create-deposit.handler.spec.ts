import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ok, err } from 'neverthrow';
import { CreateDepositHandler } from '@/transacciones/application/commands/v1/handlers/create-deposit.handler';
import { CreateDepositCommand } from '@/transacciones/application/commands/v1/create-deposit.command';
import { TransactionRepository } from '@/transacciones/domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '@/transacciones/domain/repositories/account-ownership.repository';
import { EventPublisher } from '@/transacciones/application/services/event-publisher';

describe('CreateDepositHandler', () => {
  let handler: CreateDepositHandler;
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
      findByAccountId: jest.fn().mockResolvedValue(ok({ accountId: 'acc-1', clientId: 'client-1', syncedAt: new Date() })),
      save: jest.fn().mockResolvedValue(ok(undefined)),
    } as unknown as jest.Mocked<AccountOwnershipRepository>;

    eventPublisher = {
      publishTransactionRequested: jest.fn().mockResolvedValue(undefined),
      publishTransactionCompleted: jest.fn().mockResolvedValue(undefined),
      publishTransactionRejected: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<EventPublisher>;

    handler = new CreateDepositHandler(transactionRepo, accountOwnershipRepo, eventPublisher);
  });

  it('should create a deposit transaction and publish event', async () => {
    const command = new CreateDepositCommand('acc-1', 100, 'client-1');
    const result = await handler.execute(command);

    expect(result.type).toBe('DEPOSIT');
    expect(result.amount).toBe(100);
    expect(result.status).toBe('PENDING');
    expect(result.targetAccountId).toBe('acc-1');
    expect(transactionRepo.save).toHaveBeenCalledTimes(1);
    expect(eventPublisher.publishTransactionRequested).toHaveBeenCalledTimes(1);
  });

  it('should throw BadRequestException for invalid amount', async () => {
    const command = new CreateDepositCommand('acc-1', 0, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException when target account does not exist', async () => {
    accountOwnershipRepo.findByAccountId.mockResolvedValue(ok(null));
    const command = new CreateDepositCommand('nonexistent', 100, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });

  it('should throw InternalServerErrorException when save fails', async () => {
    transactionRepo.save.mockResolvedValue(err(new Error('DB error')));
    const command = new CreateDepositCommand('acc-1', 100, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
  });
});
