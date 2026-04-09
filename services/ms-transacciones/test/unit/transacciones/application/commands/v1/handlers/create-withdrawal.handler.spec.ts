import { BadRequestException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { ok, err } from 'neverthrow';
import { CreateWithdrawalHandler } from '@/transacciones/application/commands/v1/handlers/create-withdrawal.handler';
import { CreateWithdrawalCommand } from '@/transacciones/application/commands/v1/create-withdrawal.command';
import { TransactionRepository } from '@/transacciones/domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '@/transacciones/domain/repositories/account-ownership.repository';
import { EventPublisher } from '@/transacciones/application/services/event-publisher';

describe('CreateWithdrawalHandler', () => {
  let handler: CreateWithdrawalHandler;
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

    handler = new CreateWithdrawalHandler(transactionRepo, accountOwnershipRepo, eventPublisher);
  });

  it('should create a withdrawal transaction and publish event', async () => {
    const command = new CreateWithdrawalCommand('acc-1', 50, 'client-1');
    const result = await handler.execute(command);

    expect(result.type).toBe('WITHDRAWAL');
    expect(result.amount).toBe(50);
    expect(result.status).toBe('PENDING');
    expect(result.sourceAccountId).toBe('acc-1');
    expect(transactionRepo.save).toHaveBeenCalledTimes(1);
    expect(eventPublisher.publishTransactionRequested).toHaveBeenCalledTimes(1);
  });

  it('should throw BadRequestException for invalid amount', async () => {
    const command = new CreateWithdrawalCommand('acc-1', -10, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });

  it('should throw ForbiddenException when account does not belong to client', async () => {
    accountOwnershipRepo.findByAccountId.mockResolvedValue(ok({ accountId: 'acc-1', clientId: 'other-client', syncedAt: new Date() }));
    const command = new CreateWithdrawalCommand('acc-1', 50, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException when account not found in ownership', async () => {
    accountOwnershipRepo.findByAccountId.mockResolvedValue(ok(null));
    const command = new CreateWithdrawalCommand('nonexistent', 50, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(ForbiddenException);
  });

  it('should throw InternalServerErrorException when save fails', async () => {
    transactionRepo.save.mockResolvedValue(err(new Error('DB error')));
    const command = new CreateWithdrawalCommand('acc-1', 50, 'client-1');
    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
  });
});
