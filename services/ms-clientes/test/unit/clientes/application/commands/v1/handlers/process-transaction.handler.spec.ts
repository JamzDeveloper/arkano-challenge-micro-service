import { ok } from 'neverthrow';
import { ProcessTransactionHandler } from '@/clientes/application/commands/v1/handlers/process-transaction.handler';
import { ProcessTransactionCommand } from '@/clientes/application/commands/v1/process-transaction.command';
import { AccountRepository } from '@/clientes/domain/repositories/account.repository';
import { EventPublisher } from '@/clientes/application/services/event-publisher';
import { Account } from '@/clientes/domain/entities/account.entity';
import { AccountNotFoundError } from '@/clientes/domain/exceptions';

describe('ProcessTransactionHandler', () => {
  let handler: ProcessTransactionHandler;
  let accountRepository: jest.Mocked<AccountRepository>;
  let eventPublisher: jest.Mocked<EventPublisher>;

  const makeAccount = (overrides: Partial<{ id: string; balance: number; clientId: string }> = {}) =>
    new Account({
      id: overrides.id ?? 'account-1',
      accountNumber: 'ACC-001',
      clientId: overrides.clientId ?? 'client-1',
      balance: overrides.balance ?? 1000,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

  beforeEach(() => {
    accountRepository = {
      findById: jest.fn(),
      findByAccountNumber: jest.fn(),
      findByClientId: jest.fn(),
      save: jest.fn().mockResolvedValue(ok(undefined)),
    } as unknown as jest.Mocked<AccountRepository>;

    eventPublisher = {
      publishClientCreated: jest.fn().mockResolvedValue(undefined),
      publishAccountCreated: jest.fn().mockResolvedValue(undefined),
      publishBalanceUpdated: jest.fn().mockResolvedValue(undefined),
      publishTransactionResult: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<EventPublisher>;

    handler = new ProcessTransactionHandler(accountRepository, eventPublisher);
  });

  describe('DEPOSIT', () => {
    it('should credit target account and publish events', async () => {
      const account = makeAccount({ balance: 500 });
      accountRepository.findById.mockResolvedValue(ok(account));

      const command = new ProcessTransactionCommand(
        'tx-1', 'DEPOSIT', 200, undefined, 'account-1', 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isOk()).toBe(true);
      expect(account.balance).toBe(700);
      expect(eventPublisher.publishBalanceUpdated).toHaveBeenCalledWith({
        accountId: 'account-1',
        previousBalance: 500,
        newBalance: 700,
        transactionId: 'tx-1',
      });
      expect(eventPublisher.publishTransactionResult).toHaveBeenCalledWith({
        transactionId: 'tx-1',
        success: true,
      });
    });

    it('should fail if target account not found', async () => {
      accountRepository.findById.mockResolvedValue(ok(null));

      const command = new ProcessTransactionCommand(
        'tx-1', 'DEPOSIT', 200, undefined, 'missing-account', 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(AccountNotFoundError);
      expect(eventPublisher.publishTransactionResult).toHaveBeenCalledWith({
        transactionId: 'tx-1',
        success: false,
        reason: expect.stringContaining('not found'),
      });
    });
  });

  describe('WITHDRAWAL', () => {
    it('should debit source account and publish events', async () => {
      const account = makeAccount({ balance: 1000 });
      accountRepository.findById.mockResolvedValue(ok(account));

      const command = new ProcessTransactionCommand(
        'tx-2', 'WITHDRAWAL', 300, 'account-1', undefined, 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isOk()).toBe(true);
      expect(account.balance).toBe(700);
      expect(eventPublisher.publishBalanceUpdated).toHaveBeenCalledWith({
        accountId: 'account-1',
        previousBalance: 1000,
        newBalance: 700,
        transactionId: 'tx-2',
      });
      expect(eventPublisher.publishTransactionResult).toHaveBeenCalledWith({
        transactionId: 'tx-2',
        success: true,
      });
    });

    it('should fail if insufficient funds', async () => {
      const account = makeAccount({ balance: 100 });
      accountRepository.findById.mockResolvedValue(ok(account));

      const command = new ProcessTransactionCommand(
        'tx-2', 'WITHDRAWAL', 500, 'account-1', undefined, 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isErr()).toBe(true);
      expect(eventPublisher.publishTransactionResult).toHaveBeenCalledWith({
        transactionId: 'tx-2',
        success: false,
        reason: 'Insufficient funds for this operation',
      });
    });

    it('should fail if source account not found', async () => {
      accountRepository.findById.mockResolvedValue(ok(null));

      const command = new ProcessTransactionCommand(
        'tx-2', 'WITHDRAWAL', 300, 'missing', undefined, 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(AccountNotFoundError);
    });
  });

  describe('TRANSFER', () => {
    it('should debit source, credit target, and publish events', async () => {
      const source = makeAccount({ id: 'src', balance: 1000 });
      const target = makeAccount({ id: 'tgt', balance: 200 });
      accountRepository.findById
        .mockResolvedValueOnce(ok(source))
        .mockResolvedValueOnce(ok(target));

      const command = new ProcessTransactionCommand(
        'tx-3', 'TRANSFER', 400, 'src', 'tgt', 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isOk()).toBe(true);
      expect(source.balance).toBe(600);
      expect(target.balance).toBe(600);
      expect(eventPublisher.publishBalanceUpdated).toHaveBeenCalledTimes(2);
      expect(eventPublisher.publishTransactionResult).toHaveBeenCalledWith({
        transactionId: 'tx-3',
        success: true,
      });
    });

    it('should fail if source account not found', async () => {
      accountRepository.findById.mockResolvedValueOnce(ok(null));

      const command = new ProcessTransactionCommand(
        'tx-3', 'TRANSFER', 400, 'missing', 'tgt', 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(AccountNotFoundError);
    });

    it('should fail if target account not found', async () => {
      const source = makeAccount({ id: 'src', balance: 1000 });
      accountRepository.findById
        .mockResolvedValueOnce(ok(source))
        .mockResolvedValueOnce(ok(null));

      const command = new ProcessTransactionCommand(
        'tx-3', 'TRANSFER', 400, 'src', 'missing', 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(AccountNotFoundError);
    });

    it('should fail if insufficient funds for transfer', async () => {
      const source = makeAccount({ id: 'src', balance: 100 });
      const target = makeAccount({ id: 'tgt', balance: 200 });
      accountRepository.findById
        .mockResolvedValueOnce(ok(source))
        .mockResolvedValueOnce(ok(target));

      const command = new ProcessTransactionCommand(
        'tx-3', 'TRANSFER', 500, 'src', 'tgt', 'client-1',
      );

      const result = await handler.execute(command);

      expect(result.isErr()).toBe(true);
      expect(eventPublisher.publishTransactionResult).toHaveBeenCalledWith({
        transactionId: 'tx-3',
        success: false,
        reason: 'Insufficient funds for this operation',
      });
    });
  });
});
