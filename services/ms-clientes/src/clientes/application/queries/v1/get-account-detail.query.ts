export class GetAccountDetailQuery {
  constructor(
    public readonly accountId: string,
    public readonly clientId: string,
  ) {}
}
