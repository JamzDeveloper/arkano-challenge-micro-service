import { Repository } from 'typeorm';
import { TypeOrmClientRepository } from '@/clientes/infrastructure/repositories/typeorm-client.repository';
import { ClientOrmEntity } from '@/clientes/infrastructure/persistence/client.orm-entity';
import { Client } from '@/clientes/domain/entities/client.entity';

describe('TypeOrmClientRepository', () => {
  let repo: TypeOrmClientRepository;
  let ormRepo: jest.Mocked<Repository<ClientOrmEntity>>;

  const sampleOrm: ClientOrmEntity = Object.assign(new ClientOrmEntity(), {
    id: 'c1',
    name: 'Alice',
    email: 'alice@test.com',
    documentId: 'DOC-001',
    passwordHash: 'hash123',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    accounts: [],
  });

  beforeEach(() => {
    ormRepo = {
      findOneBy: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<ClientOrmEntity>>;

    repo = new TypeOrmClientRepository(ormRepo);
  });

  describe('findById', () => {
    it('should return domain Client when found', async () => {
      ormRepo.findOneBy.mockResolvedValue(sampleOrm);
      const result = await repo.findById('c1');
      expect(result.isOk()).toBe(true);
      const client = result._unsafeUnwrap();
      expect(client).toBeInstanceOf(Client);
      expect(client!.id).toBe('c1');
      expect(client!.email).toBe('alice@test.com');
    });

    it('should return null when not found', async () => {
      ormRepo.findOneBy.mockResolvedValue(null);
      const result = await repo.findById('missing');
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()).toBeNull();
    });

    it('should return err on database error', async () => {
      ormRepo.findOneBy.mockRejectedValue(new Error('DB down'));
      const result = await repo.findById('c1');
      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr().message).toBe('DB down');
    });
  });

  describe('findByEmail', () => {
    it('should return domain Client when found', async () => {
      ormRepo.findOneBy.mockResolvedValue(sampleOrm);
      const result = await repo.findByEmail('alice@test.com');
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()!.email).toBe('alice@test.com');
    });
  });

  describe('findByDocumentId', () => {
    it('should return domain Client when found', async () => {
      ormRepo.findOneBy.mockResolvedValue(sampleOrm);
      const result = await repo.findByDocumentId('DOC-001');
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()!.documentId).toBe('DOC-001');
    });
  });

  describe('save', () => {
    it('should save and return ok', async () => {
      ormRepo.save.mockResolvedValue(sampleOrm);
      const client = new Client({
        id: 'c1',
        name: 'Alice',
        email: 'alice@test.com',
        documentId: 'DOC-001',
        passwordHash: 'hash123',
        createdAt: new Date('2024-01-01'),
      });
      const result = await repo.save(client);
      expect(result.isOk()).toBe(true);
      expect(ormRepo.save).toHaveBeenCalled();
    });

    it('should return err on save failure', async () => {
      ormRepo.save.mockRejectedValue(new Error('constraint'));
      const client = new Client({
        id: 'c1',
        name: 'Alice',
        email: 'alice@test.com',
        documentId: 'DOC-001',
        passwordHash: 'hash123',
        createdAt: new Date('2024-01-01'),
      });
      const result = await repo.save(client);
      expect(result.isErr()).toBe(true);
    });
  });
});
