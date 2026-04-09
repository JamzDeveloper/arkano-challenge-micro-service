import { JwtService } from '@nestjs/jwt';
import { ok, err } from 'neverthrow';
import { AuthService, RegisterDto, LoginDto } from '@/clientes/application/services/auth.service';
import { ClientRepository } from '@/clientes/domain/repositories/client.repository';
import { Client } from '@/clientes/domain/entities/client.entity';
import {
  DuplicateEmailError,
  DuplicateDocumentError,
  InvalidCredentialsError,
} from '@/clientes/domain/exceptions';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let authService: AuthService;
  let clientRepository: jest.Mocked<ClientRepository>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(() => {
    clientRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findByDocumentId: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<ClientRepository>;

    jwtService = {
      sign: jest.fn().mockReturnValue('signed-jwt-token'),
    } as unknown as jest.Mocked<JwtService>;

    authService = new AuthService(clientRepository, jwtService);
  });

  describe('register', () => {
    const dto: RegisterDto = {
      name: 'John Doe',
      email: 'john@example.com',
      documentId: 'DOC123',
      password: 'securePassword123',
    };

    it('should register a new client successfully', async () => {
      clientRepository.findByEmail.mockResolvedValue(ok(null));
      clientRepository.findByDocumentId.mockResolvedValue(ok(null));
      clientRepository.save.mockResolvedValue(ok(undefined));

      const result = await authService.register(dto);

      expect(result.isOk()).toBe(true);
      const client = result._unsafeUnwrap();
      expect(client.name).toBe(dto.name);
      expect(client.email).toBe(dto.email);
      expect(client.documentId).toBe(dto.documentId);
      expect(client.id).toBeDefined();
      expect(client.passwordHash).not.toBe(dto.password);
      // Verify the hash is valid bcrypt
      const isValid = await bcrypt.compare(dto.password, client.passwordHash);
      expect(isValid).toBe(true);
    });

    it('should return DuplicateEmailError when email already exists', async () => {
      const existingClient = new Client({
        id: 'existing-id',
        name: 'Existing',
        email: dto.email,
        documentId: 'OTHER-DOC',
        passwordHash: 'hash',
        createdAt: new Date(),
      });
      clientRepository.findByEmail.mockResolvedValue(ok(existingClient));

      const result = await authService.register(dto);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(DuplicateEmailError);
    });

    it('should return DuplicateDocumentError when documentId already exists', async () => {
      clientRepository.findByEmail.mockResolvedValue(ok(null));
      const existingClient = new Client({
        id: 'existing-id',
        name: 'Existing',
        email: 'other@example.com',
        documentId: dto.documentId,
        passwordHash: 'hash',
        createdAt: new Date(),
      });
      clientRepository.findByDocumentId.mockResolvedValue(ok(existingClient));

      const result = await authService.register(dto);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(DuplicateDocumentError);
    });

    it('should propagate repository errors from findByEmail', async () => {
      clientRepository.findByEmail.mockResolvedValue(err(new Error('DB error')));

      const result = await authService.register(dto);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr().message).toBe('DB error');
    });

    it('should propagate repository errors from save', async () => {
      clientRepository.findByEmail.mockResolvedValue(ok(null));
      clientRepository.findByDocumentId.mockResolvedValue(ok(null));
      clientRepository.save.mockResolvedValue(err(new Error('Save failed')));

      const result = await authService.register(dto);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr().message).toBe('Save failed');
    });
  });

  describe('login', () => {
    const dto: LoginDto = {
      email: 'john@example.com',
      password: 'securePassword123',
    };

    it('should return a JWT token for valid credentials', async () => {
      const passwordHash = await bcrypt.hash(dto.password, 10);
      const client = new Client({
        id: 'client-id-123',
        name: 'John Doe',
        email: dto.email,
        documentId: 'DOC123',
        passwordHash,
        createdAt: new Date(),
      });
      clientRepository.findByEmail.mockResolvedValue(ok(client));

      const result = await authService.login(dto);

      expect(result.isOk()).toBe(true);
      const token = result._unsafeUnwrap();
      expect(token.accessToken).toBe('signed-jwt-token');
      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: 'client-id-123',
        email: dto.email,
      });
    });

    it('should return InvalidCredentialsError when email not found', async () => {
      clientRepository.findByEmail.mockResolvedValue(ok(null));

      const result = await authService.login(dto);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(InvalidCredentialsError);
    });

    it('should return InvalidCredentialsError when password is wrong', async () => {
      const wrongHash = await bcrypt.hash('differentPassword', 10);
      const client = new Client({
        id: 'client-id-123',
        name: 'John Doe',
        email: dto.email,
        documentId: 'DOC123',
        passwordHash: wrongHash,
        createdAt: new Date(),
      });
      clientRepository.findByEmail.mockResolvedValue(ok(client));

      const result = await authService.login(dto);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(InvalidCredentialsError);
    });

    it('should not reveal whether email or password failed', async () => {
      // Test with wrong email
      clientRepository.findByEmail.mockResolvedValue(ok(null));
      const resultBadEmail = await authService.login(dto);
      const errorBadEmail = resultBadEmail._unsafeUnwrapErr();

      // Test with wrong password
      const wrongHash = await bcrypt.hash('differentPassword', 10);
      const client = new Client({
        id: 'id',
        name: 'Name',
        email: dto.email,
        documentId: 'DOC',
        passwordHash: wrongHash,
        createdAt: new Date(),
      });
      clientRepository.findByEmail.mockResolvedValue(ok(client));
      const resultBadPwd = await authService.login(dto);
      const errorBadPwd = resultBadPwd._unsafeUnwrapErr();

      // Both should produce the same error message
      expect(errorBadEmail.message).toBe(errorBadPwd.message);
      expect(errorBadEmail.message).toBe('Invalid email or password');
    });

    it('should propagate repository errors', async () => {
      clientRepository.findByEmail.mockResolvedValue(err(new Error('DB error')));

      const result = await authService.login(dto);

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr().message).toBe('DB error');
    });
  });
});
