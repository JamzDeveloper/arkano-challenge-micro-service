export class CreateWithdrawalCommand {
  constructor(
    public readonly sourceAccountId: string,
    public readonly amount: number,
    public readonly clientId: string,
  ) {}
}
