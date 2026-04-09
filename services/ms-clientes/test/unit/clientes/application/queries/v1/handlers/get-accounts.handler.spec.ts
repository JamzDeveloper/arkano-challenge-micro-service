import { ok, err } from 'neverthrow';
import { InternalServerErrorException } from '@nestjs/common';
import { GetAccountsHandler } from '@/clientes/application/queries/v1/handlers/get-accounts.handler';
import { GetAccountsQuery } from '@/clientes/application/queries/v1/get-accounts.query';
import { AccountRepository } from '@/clientes/domain/repositories/account.repository';
import { Account } from '@/clientes/domain/entities/account.entity';

describe('GetAccountsHandler', () => {
  let handler: GetAccountsHandler;
  let accountRepository: jest.Mocked<AccountRepository>;

  beforeEach(() => {
    accountRepository = {
      findById: jest.fn(),
      findByAccountNumber: jest.fn(),
      findByClientId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<AccountRepository>;

    handler = new GetAccountsHandler(accountRepository);
  });

  it('should return AccountListItemDto[] for the given client', async () => {
    const accounts = [
      new Account({
        id: 'acc-1', accountNumber: 'AN-1', clientId: 'client-1',
        balance: 100, createdAt: new Date(), updatedAt: new Date(),
      }),
      new Account({
        id: 'acc-2', accountNumber: 'AN-2', clientId: 'client-1',
        balance: 200, createdAt: new Date(), updatedAt: new Date(),
      }),
    ];
    accountRepository.findByClientId.mockResolvedValue(ok(accounts));

    const result = await handler.execute(new GetAccountsQuery('client-1'));

    expect(result).toEqual([
      { id: 'acc-1', accountNumber: 'AN-1', balance: 100 },
      { id: 'acc-2', accountNumber: 'AN-2', balance: 200 },
    ]);
    expect(accountRepository.findByClientId).toHaveBeenCalledWith('client-1');
  });

  it('should return empty array when client has no accounts', async () => {
    accountRepository.findByClientId.mockResolvedValue(ok([]));

    const result = await handler.execute(new GetAccountsQuery('client-1'));

    expect(result).toHaveLength(0);
  });

  it('should throw InternalServerErrorException on repository error', async () => {
    accountRepository.findByClientId.mockResolvedValue(err(new Error('DB error')));

    await expect(
      handler.execute(new GetAccountsQuery('client-1')),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
