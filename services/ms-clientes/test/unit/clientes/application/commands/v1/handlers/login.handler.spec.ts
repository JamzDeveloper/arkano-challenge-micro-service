import { ok, err } from 'neverthrow';
import { UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { LoginHandler } from '@/clientes/application/commands/v1/handlers/login.handler';
import { LoginCommand } from '@/clientes/application/commands/v1/login.command';
import { AuthService } from '@/clientes/application/services/auth.service';
import { InvalidCredentialsError } from '@/clientes/domain/exceptions';

describe('LoginHandler', () => {
  let handler: LoginHandler;
  let authService: jest.Mocked<AuthService>;

  beforeEach(() => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    handler = new LoginHandler(authService);
  });

  const command = new LoginCommand('john@example.com', 'secret123');

  it('should return LoginResponseDto on valid credentials', async () => {
    authService.login.mockResolvedValue(ok({ accessToken: 'jwt-token' }));

    const result = await handler.execute(command);

    expect(result).toEqual({ accessToken: 'jwt-token' });
    expect(authService.login).toHaveBeenCalledWith({
      email: 'john@example.com',
      password: 'secret123',
    });
  });

  it('should throw UnauthorizedException on invalid credentials', async () => {
    authService.login.mockResolvedValue(err(new InvalidCredentialsError()));

    await expect(handler.execute(command)).rejects.toThrow(UnauthorizedException);
  });

  it('should throw InternalServerErrorException on unknown error', async () => {
    authService.login.mockResolvedValue(err(new Error('DB failure')));

    await expect(handler.execute(command)).rejects.toThrow(InternalServerErrorException);
  });
});
