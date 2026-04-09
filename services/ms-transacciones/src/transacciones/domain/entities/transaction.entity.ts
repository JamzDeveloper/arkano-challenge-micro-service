import { Result, ok, err } from 'neverthrow';
import { InvalidTransactionStateError } from '../exceptions/invalid-transaction-state.error';
import { InvalidAmountError } from '../exceptions/invalid-amount.error';
import { SameAccountTransferError } from '../exceptions/same-account-transfer.error';

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'REJECTED';

export interface TransactionProps {
  id: string;
  type: TransactionType;
  amount: number;
  sourceAccountId?: string;
  targetAccountId?: string;
  clientId: string;
  status: TransactionStatus;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTransactionProps {
  id: string;
  type: TransactionType;
  amount: number;
  sourceAccountId?: string;
  targetAccountId?: string;
  clientId: string;
}

export class Transaction {
  readonly id: string;
  readonly type: TransactionType;
  readonly amount: number;
  readonly sourceAccountId?: string;
  readonly targetAccountId?: string;
  readonly clientId: string;
  private _status: TransactionStatus;
  private _rejectionReason?: string;
  readonly createdAt: Date;
  private _updatedAt: Date;

  constructor(props: TransactionProps) {
    this.id = props.id;
    this.type = props.type;
    this.amount = props.amount;
    this.sourceAccountId = props.sourceAccountId;
    this.targetAccountId = props.targetAccountId;
    this.clientId = props.clientId;
    this._status = props.status;
    this._rejectionReason = props.rejectionReason;
    this.createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  get status(): TransactionStatus {
    return this._status;
  }

  get rejectionReason(): string | undefined {
    return this._rejectionReason;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  complete(): Result<void, InvalidTransactionStateError> {
    if (this._status !== 'PENDING') {
      return err(new InvalidTransactionStateError());
    }
    this._status = 'COMPLETED';
    this._updatedAt = new Date();
    return ok(undefined);
  }

  reject(reason: string): Result<void, InvalidTransactionStateError> {
    if (this._status !== 'PENDING') {
      return err(new InvalidTransactionStateError());
    }
    this._status = 'REJECTED';
    this._rejectionReason = reason;
    this._updatedAt = new Date();
    return ok(undefined);
  }

  static create(
    props: CreateTransactionProps,
  ): Result<Transaction, InvalidAmountError | SameAccountTransferError> {
    if (props.amount <= 0) {
      return err(new InvalidAmountError());
    }

    if (
      props.type === 'TRANSFER' &&
      props.sourceAccountId === props.targetAccountId
    ) {
      return err(new SameAccountTransferError());
    }

    const now = new Date();
    return ok(
      new Transaction({
        ...props,
        status: 'PENDING',
        createdAt: now,
        updatedAt: now,
      }),
    );
  }
}
