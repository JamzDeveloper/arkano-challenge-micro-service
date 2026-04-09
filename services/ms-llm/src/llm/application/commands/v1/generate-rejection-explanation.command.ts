export class GenerateRejectionExplanationCommand {
  constructor(
    public readonly transactionId: string,
    public readonly type: string,
    public readonly amount: number,
    public readonly reason: string,
    public readonly eventType: 'REJECTED',
  ) {}
}
