import { Test, TestingModule } from '@nestjs/testing';
import { QueryBus } from '@nestjs/cqrs';
import { GetAccountsController } from '@/clientes/interfaces/http/v1/get-accounts/get-accounts.controller';
import { GetAccountsQuery } from '@/clientes/application/queries/v1';
import { AccountListItemDto } from '@/clientes/interfaces/http/v1/get-accounts/dto/account-list-item.dto';

describe('GetAccountsController', () => {
  let controller: GetAccountsController;
  let queryBus: { execute: jest.Mock };

  beforeEach(async () => {
    queryBus = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GetAccountsController],
      providers: [{ provide: QueryBus, useValue: queryBus }],
    }).compile();

    controller = module.get<GetAccountsController>(GetAccountsController);
  });

  const req = { user: { clientId: 'client-1' } };

  it('should execute GetAccountsQuery and return the result', async () => {
    const response: AccountListItemDto[] = [
      { id: 'a1', accountNumber: 'ACC-1', balance: 100 },
      { id: 'a2', accountNumber: 'ACC-2', balance: 200 },
    ];
    queryBus.execute.mockResolvedValue(response);

    const result = await controller.getAccounts(req);

    expect(queryBus.execute).toHaveBeenCalledWith(new GetAccountsQuery('client-1'));
    expect(result).toBe(response);
  });
});
