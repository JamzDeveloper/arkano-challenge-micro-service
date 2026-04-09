import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus } from '@nestjs/cqrs';
import { CreateAccountController } from '@/clientes/interfaces/http/v1/create-account/create-account.controller';
import { CreateAccountCommand } from '@/clientes/application/commands/v1';
import { CreateAccountResponseDto } from '@/clientes/interfaces/http/v1/create-account/dto/create-account-response.dto';

describe('CreateAccountController', () => {
  let controller: CreateAccountController;
  let commandBus: { execute: jest.Mock };

  beforeEach(async () => {
    commandBus = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CreateAccountController],
      providers: [{ provide: CommandBus, useValue: commandBus }],
    }).compile();

    controller = module.get<CreateAccountController>(CreateAccountController);
  });

  const req = { user: { clientId: 'client-1' } };

  it('should execute CreateAccountCommand and return the result', async () => {
    const response: CreateAccountResponseDto = {
      id: 'acc-1',
      accountNumber: 'ACC-001',
      clientId: 'client-1',
      balance: 0,
      createdAt: new Date('2024-01-01'),
    };
    commandBus.execute.mockResolvedValue(response);

    const result = await controller.create(req);

    expect(commandBus.execute).toHaveBeenCalledWith(
      new CreateAccountCommand('client-1'),
    );
    expect(result).toBe(response);
  });
});
