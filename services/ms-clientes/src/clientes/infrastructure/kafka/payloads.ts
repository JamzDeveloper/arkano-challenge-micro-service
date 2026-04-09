export interface TransactionRequestedPayload {
  transactionId: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
  amount: number;
  sourceAccountId?: string;
  targetAccountId?: string;
  clientId: string;
}
