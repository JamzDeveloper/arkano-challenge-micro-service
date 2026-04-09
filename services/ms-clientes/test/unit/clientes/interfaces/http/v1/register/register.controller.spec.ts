import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus } from '@nestjs/cqrs';
import { RegisterController } from '@/clientes/interfaces/http/v1/register/register.controller';
import { RegisterClientCommand } from '@/clientes/application/commands/v1';
import { RegisterResponseDto } from '@/clientes/interfaces/http/v1/register/dto/register-response.dto';

describe('RegisterController', () => {
  let controller: RegisterController;
  let commandBus: { execute: jest.Mock };

  beforeEach(async () => {
    commandBus = { execute: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RegisterController],
      providers: [{ provide: CommandBus, useValue: commandBus }],
    }).compile();

    controller = module.get<RegisterController>(RegisterController);
  });

  const dto = {
    name: 'John Doe',
    email: 'john@example.com',
    documentId: 'DOC-123',
    password: 'secret123',
  };

  it('should execute RegisterClientCommand and return the result', async () => {
    const response: RegisterResponseDto = {
      id: 'uuid-1',
      name: dto.name,
      email: dto.email,
      documentId: dto.documentId,
      createdAt: new Date('2024-01-01'),
    };
    commandBus.execute.mockResolvedValue(response);

    const result = await controller.register(dto);

    expect(commandBus.execute).toHaveBeenCalledWith(
      new RegisterClientCommand(dto.name, dto.email, dto.documentId, dto.password),
    );
    expect(result).toBe(response);
  });
});
