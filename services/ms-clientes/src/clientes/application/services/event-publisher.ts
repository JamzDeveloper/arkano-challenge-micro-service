export interface ClientCreatedPayload {
  clientId: string;
  name: string;
  email: string;
}

export interface AccountCreatedPayload {
  accountId: string;
  clientId: string;
  accountNumber: string;
  initialBalance: number;
}

export interface TransactionResultPayload {
  transactionId: string;
  success: boolean;
  reason?: string;
}

export interface BalanceUpdatedPayload {
  accountId: string;
  previousBalance: number;
  newBalance: number;
  transactionId: string;
}

export abstract class EventPublisher {
  abstract publishClientCreated(payload: ClientCreatedPayload): Promise<void>;
  abstract publishAccountCreated(payload: AccountCreatedPayload): Promise<void>;
  abstract publishBalanceUpdated(payload: BalanceUpdatedPayload): Promise<void>;
  abstract publishTransactionResult(payload: TransactionResultPayload): Promise<void>;
}
