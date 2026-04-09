export interface TransactionRequestedPayload {
  transactionId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
  amount: number;
  sourceAccountId?: string;
  targetAccountId?: string;
  clientId: string;
}

export interface TransactionCompletedPayload {
  transactionId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
  amount: number;
  sourceAccountId?: string;
  targetAccountId?: string;
  completedAt: string;
}

export interface TransactionRejectedPayload {
  transactionId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
  amount: number;
  reason: string;
  rejectedAt: string;
}

export abstract class EventPublisher {
  abstract publishTransactionRequested(payload: TransactionRequestedPayload): Promise<void>;
  abstract publishTransactionCompleted(payload: TransactionCompletedPayload): Promise<void>;
  abstract publishTransactionRejected(payload: TransactionRejectedPayload): Promise<void>;
}
