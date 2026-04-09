import { ok, err } from 'neverthrow';
import { ConflictException, InternalServerErrorException } from '@nestjs/common';
import { RegisterClientHandler } from '@/clientes/application/commands/v1/handlers/register-client.handler';
import { RegisterClientCommand } from '@/clientes/application/commands/v1/register-client.command';
import { AuthService } from '@/clientes/application/services/auth.service';
import { EventPublisher } from '@/clientes/application/services/event-publisher';
import { Client } from '@/clientes/domain/entities/client.entity';
import { DuplicateEmailError, DuplicateDocumentError } from '@/clientes/domain/exceptions';

describe('RegisterClientHandler', () => {
  let handler: RegisterClientHandler;
  let authService: jest.Mocked<AuthService>;
  let eventPublisher: jest.Mocked<EventPublisher>;

  beforeEach(() => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    eventPublisher = {
      publishClientCreated: jest.fn().mockResolvedValue(undefined),
      publishAccountCreated: jest.fn().mockResolvedValue(undefined),
      publishBalanceUpdated: jest.fn().mockResolvedValue(undefined),
      publishTransactionResult: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<EventPublisher>;

    handler = new RegisterClientHandler(authService, eventPublisher);
  });

  const command = new RegisterClientCommand(
    'John Doe',
    'john@example.com',
    'DOC123',
    'password123',
  );

  it('should register client, publish event, and return RegisterResponseDto', async () => {
    const client = new Client({
      id: 'client-id',
      name: 'John Doe',
      email: 'john@example.com',
      documentId: 'DOC123',
      passwordHash: 'hashed',
      createdAt: new Date('2024-01-01'),
    });
    authService.register.mockResolvedValue(ok(client));

    const result = await handler.execute(command);

    expect(result).toEqual({
      id: 'client-id',
      name: 'John Doe',
      email: 'john@example.com',
      documentId: 'DOC123',
      createdAt: new Date('2024-01-01'),
    });
    expect(authService.register).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com',
      documentId: 'DOC123',
      password: 'password123',
    });
    expect(eventPublisher.publishClientCreated).toHaveBeenCalledWith({
      clientId: 'client-id',
      name: 'John Doe',
      email: 'john@example.com',
    });
  });

  it('should throw ConflictException on duplicate email', async () => {
    authService.register.mockResolvedValue(
      err(new DuplicateEmailError('john@example.com')),
    );

    await expect(handler.execute(command)).rejects.toThrow(ConflictException);
    expect(eventPublisher.publishClientCreated).not.toHaveBeenCalled();
  });

  it('should throw ConflictException on duplicate document', async () => {
    authService.register.mockResolvedValue(
      err(new DuplicateDocumentError('DOC123')),
    );

    await expect(handler.execute(command)).rejects.toThrow(ConflictException);
    expect(eventPublisher.publishClientCreated).not.toHaveBeenCalled();
  });

  it('should throw InternalServerErrorException on unknown error', async () => {
    authService.register.mockResolvedValue(err(new Error('DB error')));

    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
    expect(eventPublisher.publishClientCreated).not.toHaveBeenCalled();
  });
});
