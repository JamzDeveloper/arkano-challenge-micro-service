import { Client } from '@/clientes/domain/entities/client.entity';

describe('Client Entity', () => {
  it('should create a client with given props', () => {
    const now = new Date();
    const client = new Client({
      id: 'client-1',
      name: 'John Doe',
      email: 'john@example.com',
      documentId: 'DOC-123',
      passwordHash: 'hashed-pw',
      createdAt: now,
    });

    expect(client.id).toBe('client-1');
    expect(client.name).toBe('John Doe');
    expect(client.email).toBe('john@example.com');
    expect(client.documentId).toBe('DOC-123');
    expect(client.passwordHash).toBe('hashed-pw');
    expect(client.createdAt).toBe(now);
  });
});
