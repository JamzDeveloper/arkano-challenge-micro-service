import { Test, TestingModule } from '@nestjs/testing';
import { QueryBus } from '@nestjs/cqrs';
import { GetAccountDetailController } from '@/clientes/interfaces/http/v1/get-account-detail/get-account-detail.controller';
import { GetAccountDetailQuery } from '@/clientes/application/queries/v1';
import { AccountDetailDto } from '@/clientes/interfaces/http/v1/get-account-detail/dto/account-detail.dto';

describe('GetAccountDetailController', () => {
  let controller: GetAccountDetailController;
  let queryBus: { execute: jest.Mock };

  beforeEach(async () => {
    queryBus = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [GetAccountDetailController],
      providers: [{ provide: QueryBus, useValue: queryBus }],
    }).compile();

    controller = module.get<GetAccountDetailController>(GetAccountDetailController);
  });

  const req = { user: { clientId: 'client-1' } };

  it('should execute GetAccountDetailQuery and return the result', async () => {
    const response: AccountDetailDto = {
      id: 'acc-1',
      accountNumber: 'ACC-001',
      clientId: 'client-1',
      balance: 500,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-06-01'),
    };
    queryBus.execute.mockResolvedValue(response);

    const result = await controller.getDetail('acc-1', req);

    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetAccountDetailQuery('acc-1', 'client-1'),
    );
    expect(result).toBe(response);
  });
});
