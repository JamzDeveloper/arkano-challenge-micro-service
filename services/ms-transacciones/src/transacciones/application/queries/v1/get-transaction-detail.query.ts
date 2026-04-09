export class GetTransactionDetailQuery {
  constructor(
    public readonly transactionId: string,
    public readonly clientId: string,
  ) {}
}
