import { Result } from 'neverthrow';
import { Client } from '../entities/client.entity';

export abstract class ClientRepository {
  abstract findById(id: string): Promise<Result<Client | null, Error>>;
  abstract findByEmail(email: string): Promise<Result<Client | null, Error>>;
  abstract findByDocumentId(documentId: string): Promise<Result<Client | null, Error>>;
  abstract save(client: Client): Promise<Result<void, Error>>;
}
