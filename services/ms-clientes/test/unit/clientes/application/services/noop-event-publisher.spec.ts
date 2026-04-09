import { NoOpEventPublisher } from '@/clientes/application/services/noop-event-publisher';

describe('NoOpEventPublisher', () => {
  let publisher: NoOpEventPublisher;

  beforeEach(() => {
    publisher = new NoOpEventPublisher();
  });

  it('should not throw on publishClientCreated', async () => {
    await expect(
      publisher.publishClientCreated({ clientId: '1', name: 'Test', email: 'a@b.com' }),
    ).resolves.toBeUndefined();
  });

  it('should not throw on publishAccountCreated', async () => {
    await expect(
      publisher.publishAccountCreated({
        accountId: '1', clientId: '2', accountNumber: 'AN-1', initialBalance: 0,
      }),
    ).resolves.toBeUndefined();
  });

  it('should not throw on publishBalanceUpdated', async () => {
    await expect(
      publisher.publishBalanceUpdated({
        accountId: '1', previousBalance: 100, newBalance: 200, transactionId: 'tx-1',
      }),
    ).resolves.toBeUndefined();
  });

  it('should not throw on publishTransactionResult', async () => {
    await expect(
      publisher.publishTransactionResult({ transactionId: 'tx-1', success: true }),
    ).resolves.toBeUndefined();
  });
});
