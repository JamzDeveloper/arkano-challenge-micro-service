import { Result, ok, err } from 'neverthrow';
import { InvalidAmountError } from '../exceptions/invalid-amount.error';
import { InsufficientFundsError } from '../exceptions/insufficient-funds.error';

export interface AccountProps {
  id: string;
  accountNumber: string;
  clientId: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
}

export class Account {
  readonly id: string;
  readonly accountNumber: string;
  readonly clientId: string;
  private _balance: number;
  readonly createdAt: Date;
  private _updatedAt: Date;

  constructor(props: AccountProps) {
    this.id = props.id;
    this.accountNumber = props.accountNumber;
    this.clientId = props.clientId;
    this._balance = props.balance;
    this.createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  get balance(): number {
    return this._balance;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  credit(amount: number): Result<void, InvalidAmountError> {
    if (amount <= 0) {
      return err(new InvalidAmountError());
    }
    this._balance += amount;
    this._updatedAt = new Date();
    return ok(undefined);
  }

  debit(amount: number): Result<void, InvalidAmountError | InsufficientFundsError> {
    if (amount <= 0) {
      return err(new InvalidAmountError());
    }
    if (this._balance < amount) {
      return err(new InsufficientFundsError());
    }
    this._balance -= amount;
    this._updatedAt = new Date();
    return ok(undefined);
  }
}
