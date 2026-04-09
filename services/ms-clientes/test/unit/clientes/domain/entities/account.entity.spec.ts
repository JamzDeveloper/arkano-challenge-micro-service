import { Account, AccountProps } from '@/clientes/domain/entities/account.entity';
import { InvalidAmountError } from '@/clientes/domain/exceptions/invalid-amount.error';
import { InsufficientFundsError } from '@/clientes/domain/exceptions/insufficient-funds.error';

function makeAccount(overrides: Partial<AccountProps> = {}): Account {
  return new Account({
    id: 'acc-1',
    accountNumber: '1234567890',
    clientId: 'client-1',
    balance: 100,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  });
}

describe('Account Entity', () => {
  describe('constructor', () => {
    it('should create an account with given props', () => {
      const account = makeAccount();
      expect(account.id).toBe('acc-1');
      expect(account.accountNumber).toBe('1234567890');
      expect(account.clientId).toBe('client-1');
      expect(account.balance).toBe(100);
    });
  });

  describe('credit', () => {
    it('should increase balance by the given amount', () => {
      const account = makeAccount({ balance: 50 });
      const result = account.credit(30);
      expect(result.isOk()).toBe(true);
      expect(account.balance).toBe(80);
    });

    it('should reject zero amount', () => {
      const account = makeAccount();
      const result = account.credit(0);
      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(InvalidAmountError);
    });

    it('should reject negative amount', () => {
      const account = makeAccount();
      const result = account.credit(-10);
      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(InvalidAmountError);
    });
  });

  describe('debit', () => {
    it('should decrease balance by the given amount', () => {
      const account = makeAccount({ balance: 100 });
      const result = account.debit(40);
      expect(result.isOk()).toBe(true);
      expect(account.balance).toBe(60);
    });

    it('should reject zero amount', () => {
      const account = makeAccount();
      const result = account.debit(0);
      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(InvalidAmountError);
    });

    it('should reject negative amount', () => {
      const account = makeAccount();
      const result = account.debit(-5);
      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(InvalidAmountError);
    });

    it('should reject debit when insufficient funds', () => {
      const account = makeAccount({ balance: 10 });
      const result = account.debit(50);
      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(InsufficientFundsError);
    });

    it('should allow debit of exact balance', () => {
      const account = makeAccount({ balance: 100 });
      const result = account.debit(100);
      expect(result.isOk()).toBe(true);
      expect(account.balance).toBe(0);
    });
  });
});
