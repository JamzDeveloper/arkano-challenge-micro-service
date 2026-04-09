export class CreateTransferCommand {
  constructor(
    public readonly sourceAccountId: string,
    public readonly targetAccountId: string,
    public readonly amount: number,
    public readonly clientId: string,
  ) {}
}
