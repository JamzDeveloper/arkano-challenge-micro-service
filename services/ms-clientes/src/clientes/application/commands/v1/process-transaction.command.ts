export class ProcessTransactionCommand {
  constructor(
    public readonly transactionId: string,
    public readonly type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER',
    public readonly amount: number,
    public readonly sourceAccountId: string | undefined,
    public readonly targetAccountId: string | undefined,
    public readonly clientId: string,
  ) {}
}
