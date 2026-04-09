export interface ClientProps {
  id: string;
  name: string;
  email: string;
  documentId: string;
  passwordHash: string;
  createdAt: Date;
}

export class Client {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly documentId: string;
  readonly passwordHash: string;
  readonly createdAt: Date;

  constructor(props: ClientProps) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.documentId = props.documentId;
    this.passwordHash = props.passwordHash;
    this.createdAt = props.createdAt;
  }
}
