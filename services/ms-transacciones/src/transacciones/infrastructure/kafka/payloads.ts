export interface TransactionResultPayload {
  transactionId: string;
  success: boolean;
  reason?: string;
}

export interface AccountCreatedPayload {
  accountId: string;
  clientId: string;
  accountNumber: string;
  initialBalance: number;
}
