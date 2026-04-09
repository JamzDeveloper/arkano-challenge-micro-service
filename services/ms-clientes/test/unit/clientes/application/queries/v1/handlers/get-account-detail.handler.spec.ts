import { ok, err } from 'neverthrow';
import { NotFoundException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { GetAccountDetailHandler } from '@/clientes/application/queries/v1/handlers/get-account-detail.handler';
import { GetAccountDetailQuery } from '@/clientes/application/queries/v1/get-account-detail.query';
import { AccountRepository } from '@/clientes/domain/repositories/account.repository';
import { Account } from '@/clientes/domain/entities/account.entity';

describe('GetAccountDetailHandler', () => {
  let handler: GetAccountDetailHandler;
  let accountRepository: jest.Mocked<AccountRepository>;

  beforeEach(() => {
    accountRepository = {
      findById: jest.fn(),
      findByAccountNumber: jest.fn(),
      findByClientId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<AccountRepository>;

    handler = new GetAccountDetailHandler(accountRepository);
  });

  const makeAccount = (clientId = 'client-1') =>
    new Account({
      id: 'acc-1',
      accountNumber: 'AN-1',
      clientId,
      balance: 500,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-06-01'),
    });

  it('should return AccountDetailDto when client owns the account', async () => {
    const account = makeAccount('client-1');
    accountRepository.findById.mockResolvedValue(ok(account));

    const result = await handler.execute(
      new GetAccountDetailQuery('acc-1', 'client-1'),
    );

    expect(result).toEqual({
      id: 'acc-1',
      accountNumber: 'AN-1',
      clientId: 'client-1',
      balance: 500,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-06-01'),
    });
  });

  it('should throw NotFoundException when account does not exist', async () => {
    accountRepository.findById.mockResolvedValue(ok(null));

    await expect(
      handler.execute(new GetAccountDetailQuery('missing', 'client-1')),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException when client does not own the account', async () => {
    const account = makeAccount('other-client');
    accountRepository.findById.mockResolvedValue(ok(account));

    await expect(
      handler.execute(new GetAccountDetailQuery('acc-1', 'client-1')),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw InternalServerErrorException on repository error', async () => {
    accountRepository.findById.mockResolvedValue(err(new Error('DB error')));

    await expect(
      handler.execute(new GetAccountDetailQuery('acc-1', 'client-1')),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
