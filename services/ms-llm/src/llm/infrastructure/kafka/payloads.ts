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
