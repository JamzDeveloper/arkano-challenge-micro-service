import { ok, err } from 'neverthrow';
import { InternalServerErrorException } from '@nestjs/common';
import { CreateAccountHandler } from '@/clientes/application/commands/v1/handlers/create-account.handler';
import { CreateAccountCommand } from '@/clientes/application/commands/v1/create-account.command';
import { AccountRepository } from '@/clientes/domain/repositories/account.repository';
import { EventPublisher } from '@/clientes/application/services/event-publisher';

describe('CreateAccountHandler', () => {
  let handler: CreateAccountHandler;
  let accountRepository: jest.Mocked<AccountRepository>;
  let eventPublisher: jest.Mocked<EventPublisher>;

  beforeEach(() => {
    accountRepository = {
      findById: jest.fn(),
      findByAccountNumber: jest.fn(),
      findByClientId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<AccountRepository>;

    eventPublisher = {
      publishClientCreated: jest.fn().mockResolvedValue(undefined),
      publishAccountCreated: jest.fn().mockResolvedValue(undefined),
      publishBalanceUpdated: jest.fn().mockResolvedValue(undefined),
      publishTransactionResult: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<EventPublisher>;

    handler = new CreateAccountHandler(accountRepository, eventPublisher);
  });

  const command = new CreateAccountCommand('client-id-123');

  it('should create account and return CreateAccountResponseDto', async () => {
    accountRepository.save.mockResolvedValue(ok(undefined));

    const result = await handler.execute(command);

    expect(result.clientId).toBe('client-id-123');
    expect(result.balance).toBe(0);
    expect(result.id).toBeDefined();
    expect(result.accountNumber).toBeDefined();
    expect(result.createdAt).toBeInstanceOf(Date);
    expect(eventPublisher.publishAccountCreated).toHaveBeenCalledWith({
      accountId: result.id,
      clientId: 'client-id-123',
      accountNumber: result.accountNumber,
      initialBalance: 0,
    });
  });

  it('should throw InternalServerErrorException if save fails', async () => {
    accountRepository.save.mockResolvedValue(err(new Error('Save failed')));

    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
    expect(eventPublisher.publishAccountCreated).not.toHaveBeenCalled();
  });

  it('should generate unique account numbers for different calls', async () => {
    accountRepository.save.mockResolvedValue(ok(undefined));

    const result1 = await handler.execute(command);
    const result2 = await handler.execute(command);

    expect(result1.accountNumber).not.toBe(result2.accountNumber);
    expect(result1.id).not.toBe(result2.id);
  });
});
