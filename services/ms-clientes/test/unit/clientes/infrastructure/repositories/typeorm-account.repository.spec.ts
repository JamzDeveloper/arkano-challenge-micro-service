import { Repository } from 'typeorm';
import { TypeOrmAccountRepository } from '@/clientes/infrastructure/repositories/typeorm-account.repository';
import { AccountOrmEntity } from '@/clientes/infrastructure/persistence/account.orm-entity';
import { Account } from '@/clientes/domain/entities/account.entity';

describe('TypeOrmAccountRepository', () => {
  let repo: TypeOrmAccountRepository;
  let ormRepo: jest.Mocked<Repository<AccountOrmEntity>>;

  const now = new Date('2024-01-01');

  const sampleOrm: AccountOrmEntity = Object.assign(new AccountOrmEntity(), {
    id: 'a1',
    accountNumber: 'ACC-001',
    clientId: 'c1',
    balance: '1000.50',
    createdAt: now,
    updatedAt: now,
  });

  beforeEach(() => {
    ormRepo = {
      findOneBy: jest.fn(),
      findBy: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<AccountOrmEntity>>;

    repo = new TypeOrmAccountRepository(ormRepo);
  });

  describe('findById', () => {
    it('should return domain Account when found', async () => {
      ormRepo.findOneBy.mockResolvedValue(sampleOrm);
      const result = await repo.findById('a1');
      expect(result.isOk()).toBe(true);
      const account = result._unsafeUnwrap();
      expect(account).toBeInstanceOf(Account);
      expect(account!.id).toBe('a1');
      expect(account!.balance).toBe(1000.50);
    });

    it('should return null when not found', async () => {
      ormRepo.findOneBy.mockResolvedValue(null);
      const result = await repo.findById('missing');
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()).toBeNull();
    });

    it('should return err on database error', async () => {
      ormRepo.findOneBy.mockRejectedValue(new Error('DB down'));
      const result = await repo.findById('a1');
      expect(result.isErr()).toBe(true);
    });
  });

  describe('findByAccountNumber', () => {
    it('should return domain Account when found', async () => {
      ormRepo.findOneBy.mockResolvedValue(sampleOrm);
      const result = await repo.findByAccountNumber('ACC-001');
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()!.accountNumber).toBe('ACC-001');
    });
  });

  describe('findByClientId', () => {
    it('should return array of domain Accounts', async () => {
      ormRepo.findBy.mockResolvedValue([sampleOrm]);
      const result = await repo.findByClientId('c1');
      expect(result.isOk()).toBe(true);
      const accounts = result._unsafeUnwrap();
      expect(accounts).toHaveLength(1);
      expect(accounts[0].clientId).toBe('c1');
    });

    it('should return empty array when none found', async () => {
      ormRepo.findBy.mockResolvedValue([]);
      const result = await repo.findByClientId('c2');
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()).toHaveLength(0);
    });
  });

  describe('save', () => {
    it('should save and return ok', async () => {
      ormRepo.save.mockResolvedValue(sampleOrm);
      const account = new Account({
        id: 'a1',
        accountNumber: 'ACC-001',
        clientId: 'c1',
        balance: 1000.50,
        createdAt: now,
        updatedAt: now,
      });
      const result = await repo.save(account);
      expect(result.isOk()).toBe(true);
      expect(ormRepo.save).toHaveBeenCalled();
    });

    it('should return err on save failure', async () => {
      ormRepo.save.mockRejectedValue(new Error('constraint'));
      const account = new Account({
        id: 'a1',
        accountNumber: 'ACC-001',
        clientId: 'c1',
        balance: 0,
        createdAt: now,
        updatedAt: now,
      });
      const result = await repo.save(account);
      expect(result.isErr()).toBe(true);
    });
  });
});
