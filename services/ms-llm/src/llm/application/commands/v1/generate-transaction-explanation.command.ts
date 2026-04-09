export class GenerateTransactionExplanationCommand {
  constructor(
    public readonly transactionId: string,
    public readonly type: string,
    public readonly amount: number,
    public readonly sourceAccountId: string | undefined,
    public readonly targetAccountId: string | undefined,
    public readonly eventType: 'COMPLETED',
  ) {}
}
