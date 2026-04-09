export class RegisterClientCommand {
  constructor(
    public readonly name: string,
    public readonly email: string,
    public readonly documentId: string,
    public readonly password: string,
  ) {}
}
