import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Result, ok, err } from 'neverthrow';
import { ClientRepository } from '../../domain/repositories/client.repository';
import { Client } from '../../domain/entities/client.entity';
import { ClientOrmEntity } from '../persistence/client.orm-entity';

@Injectable()
export class TypeOrmClientRepository extends ClientRepository {
  constructor(
    @InjectRepository(ClientOrmEntity)
    private readonly ormRepo: Repository<ClientOrmEntity>,
  ) {
    super();
  }

  async findById(id: string): Promise<Result<Client | null, Error>> {
    try {
      const entity = await this.ormRepo.findOneBy({ id });
      return ok(entity ? TypeOrmClientRepository.toDomain(entity) : null);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async findByEmail(email: string): Promise<Result<Client | null, Error>> {
    try {
      const entity = await this.ormRepo.findOneBy({ email });
      return ok(entity ? TypeOrmClientRepository.toDomain(entity) : null);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async findByDocumentId(documentId: string): Promise<Result<Client | null, Error>> {
    try {
      const entity = await this.ormRepo.findOneBy({ documentId });
      return ok(entity ? TypeOrmClientRepository.toDomain(entity) : null);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  async save(client: Client): Promise<Result<void, Error>> {
    try {
      const ormEntity = TypeOrmClientRepository.toOrm(client);
      await this.ormRepo.save(ormEntity);
      return ok(undefined);
    } catch (error) {
      return err(error instanceof Error ? error : new Error(String(error)));
    }
  }

  private static toDomain(entity: ClientOrmEntity): Client {
    return new Client({
      id: entity.id,
      name: entity.name,
      email: entity.email,
      documentId: entity.documentId,
      passwordHash: entity.passwordHash,
      createdAt: entity.createdAt,
    });
  }

  private static toOrm(client: Client): ClientOrmEntity {
    const entity = new ClientOrmEntity();
    entity.id = client.id;
    entity.name = client.name;
    entity.email = client.email;
    entity.documentId = client.documentId;
    entity.passwordHash = client.passwordHash;
    entity.createdAt = client.createdAt;
    return entity;
  }
}
