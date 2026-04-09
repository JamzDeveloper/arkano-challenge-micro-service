import { Transaction } from '@/transacciones/domain/entities/transaction.entity';

describe('Transaction Entity', () => {
  const baseProps = {
    id: 'tx-1',
    type: 'DEPOSIT' as const,
    amount: 100,
    targetAccountId: 'acc-1',
    clientId: 'client-1',
    status: 'PENDING' as const,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('create()', () => {
    it('should create a PENDING deposit transaction', () => {
      const result = Transaction.create({
        id: 'tx-1',
        type: 'DEPOSIT',
        amount: 100,
        targetAccountId: 'acc-1',
        clientId: 'client-1',
      });

      expect(result.isOk()).toBe(true);
      const tx = result._unsafeUnwrap();
      expect(tx.status).toBe('PENDING');
      expect(tx.amount).toBe(100);
      expect(tx.type).toBe('DEPOSIT');
    });

    it('should reject amount <= 0', () => {
      const result = Transaction.create({
        id: 'tx-1',
        type: 'DEPOSIT',
        amount: 0,
        targetAccountId: 'acc-1',
        clientId: 'client-1',
      });

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr().message).toContain('Amount');
    });

    it('should reject negative amount', () => {
      const result = Transaction.create({
        id: 'tx-1',
        type: 'DEPOSIT',
        amount: -50,
        targetAccountId: 'acc-1',
        clientId: 'client-1',
      });

      expect(result.isErr()).toBe(true);
    });

    it('should reject transfer with same source and target', () => {
      const result = Transaction.create({
        id: 'tx-1',
        type: 'TRANSFER',
        amount: 100,
        sourceAccountId: 'acc-1',
        targetAccountId: 'acc-1',
        clientId: 'client-1',
      });

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr().message).toContain('different');
    });

    it('should allow transfer with different source and target', () => {
      const result = Transaction.create({
        id: 'tx-1',
        type: 'TRANSFER',
        amount: 100,
        sourceAccountId: 'acc-1',
        targetAccountId: 'acc-2',
        clientId: 'client-1',
      });

      expect(result.isOk()).toBe(true);
    });
  });

  describe('complete()', () => {
    it('should transition PENDING to COMPLETED', () => {
      const tx = new Transaction(baseProps);
      const result = tx.complete();

      expect(result.isOk()).toBe(true);
      expect(tx.status).toBe('COMPLETED');
    });

    it('should reject completing a COMPLETED transaction', () => {
      const tx = new Transaction({ ...baseProps, status: 'COMPLETED' });
      const result = tx.complete();

      expect(result.isErr()).toBe(true);
    });

    it('should reject completing a REJECTED transaction', () => {
      const tx = new Transaction({ ...baseProps, status: 'REJECTED' });
      const result = tx.complete();

      expect(result.isErr()).toBe(true);
    });
  });

  describe('reject()', () => {
    it('should transition PENDING to REJECTED with reason', () => {
      const tx = new Transaction(baseProps);
      const result = tx.reject('Insufficient funds');

      expect(result.isOk()).toBe(true);
      expect(tx.status).toBe('REJECTED');
      expect(tx.rejectionReason).toBe('Insufficient funds');
    });

    it('should reject rejecting a COMPLETED transaction', () => {
      const tx = new Transaction({ ...baseProps, status: 'COMPLETED' });
      const result = tx.reject('reason');

      expect(result.isErr()).toBe(true);
    });

    it('should reject rejecting an already REJECTED transaction', () => {
      const tx = new Transaction({ ...baseProps, status: 'REJECTED' });
      const result = tx.reject('reason');

      expect(result.isErr()).toBe(true);
    });
  });
});
