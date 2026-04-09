export class CreateDepositCommand {
  constructor(
    public readonly targetAccountId: string,
    public readonly amount: number,
    public readonly clientId: string,
  ) {}
}
