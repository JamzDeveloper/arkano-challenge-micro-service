import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus } from '@nestjs/cqrs';
import { LoginController } from '@/clientes/interfaces/http/v1/login/login.controller';
import { LoginCommand } from '@/clientes/application/commands/v1';
import { LoginResponseDto } from '@/clientes/interfaces/http/v1/login/dto/login-response.dto';

describe('LoginController', () => {
  let controller: LoginController;
  let commandBus: { execute: jest.Mock };

  beforeEach(async () => {
    commandBus = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LoginController],
      providers: [{ provide: CommandBus, useValue: commandBus }],
    }).compile();

    controller = module.get<LoginController>(LoginController);
  });

  const dto = { email: 'john@example.com', password: 'secret123' };

  it('should execute LoginCommand and return the result', async () => {
    const response: LoginResponseDto = { accessToken: 'jwt-token' };
    commandBus.execute.mockResolvedValue(response);

    const result = await controller.login(dto);

    expect(commandBus.execute).toHaveBeenCalledWith(
      new LoginCommand(dto.email, dto.password),
    );
    expect(result).toBe(response);
  });
});
