export class RejectTransactionCommand {
  constructor(
    public readonly transactionId: string,
    public readonly reason: string,
  ) {}
}
