import { Repository } from 'typeorm';
import { TypeOrmProcessedEventRepository } from '@/clientes/infrastructure/repositories/typeorm-processed-event.repository';
import { ProcessedEventOrmEntity } from '@/clientes/infrastructure/persistence/processed-event.orm-entity';

describe('TypeOrmProcessedEventRepository', () => {
  let repo: TypeOrmProcessedEventRepository;
  let ormRepo: jest.Mocked<Repository<ProcessedEventOrmEntity>>;

  beforeEach(() => {
    ormRepo = {
      countBy: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<ProcessedEventOrmEntity>>;

    repo = new TypeOrmProcessedEventRepository(ormRepo);
  });

  describe('exists', () => {
    it('should return true when event exists', async () => {
      ormRepo.countBy.mockResolvedValue(1);
      const result = await repo.exists('evt-1');
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()).toBe(true);
    });

    it('should return false when event does not exist', async () => {
      ormRepo.countBy.mockResolvedValue(0);
      const result = await repo.exists('evt-2');
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()).toBe(false);
    });

    it('should return err on database error', async () => {
      ormRepo.countBy.mockRejectedValue(new Error('DB down'));
      const result = await repo.exists('evt-1');
      expect(result.isErr()).toBe(true);
    });
  });

  describe('save', () => {
    it('should save and return ok', async () => {
      ormRepo.save.mockResolvedValue({} as ProcessedEventOrmEntity);
      const result = await repo.save('evt-1', 'TransactionRequested');
      expect(result.isOk()).toBe(true);
      expect(ormRepo.save).toHaveBeenCalled();
    });

    it('should return err on save failure', async () => {
      ormRepo.save.mockRejectedValue(new Error('duplicate'));
      const result = await repo.save('evt-1', 'TransactionRequested');
      expect(result.isErr()).toBe(true);
    });
  });
});
