import { DomainException } from '@/clientes/domain/exceptions/domain.exception';
import { InvalidAmountError } from '@/clientes/domain/exceptions/invalid-amount.error';
import { InsufficientFundsError } from '@/clientes/domain/exceptions/insufficient-funds.error';
import { DuplicateEmailError } from '@/clientes/domain/exceptions/duplicate-email.error';
import { DuplicateDocumentError } from '@/clientes/domain/exceptions/duplicate-document.error';
import { AccountNotFoundError } from '@/clientes/domain/exceptions/account-not-found.error';
import { ClientNotFoundError } from '@/clientes/domain/exceptions/client-not-found.error';

describe('Domain Exceptions', () => {
  it('all exceptions should extend DomainException', () => {
    expect(new InvalidAmountError()).toBeInstanceOf(DomainException);
    expect(new InsufficientFundsError()).toBeInstanceOf(DomainException);
    expect(new DuplicateEmailError('test@test.com')).toBeInstanceOf(DomainException);
    expect(new DuplicateDocumentError('DOC-1')).toBeInstanceOf(DomainException);
    expect(new AccountNotFoundError('acc-1')).toBeInstanceOf(DomainException);
    expect(new ClientNotFoundError('client-1')).toBeInstanceOf(DomainException);
  });

  it('all exceptions should extend Error', () => {
    expect(new InvalidAmountError()).toBeInstanceOf(Error);
  });

  it('should have correct names', () => {
    expect(new InvalidAmountError().name).toBe('InvalidAmountError');
    expect(new InsufficientFundsError().name).toBe('InsufficientFundsError');
    expect(new DuplicateEmailError('x').name).toBe('DuplicateEmailError');
    expect(new DuplicateDocumentError('x').name).toBe('DuplicateDocumentError');
    expect(new AccountNotFoundError('x').name).toBe('AccountNotFoundError');
    expect(new ClientNotFoundError('x').name).toBe('ClientNotFoundError');
  });
});
