import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { Result, ok, err } from 'neverthrow';
import { ClientRepository } from '../../domain/repositories/client.repository';
import { Client } from '../../domain/entities/client.entity';
import {
  DuplicateEmailError,
  DuplicateDocumentError,
  InvalidCredentialsError,
} from '../../domain/exceptions';

export interface RegisterDto {
  name: string;
  email: string;
  documentId: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthToken {
  accessToken: string;
}

@Injectable()
export class AuthService {
  private static readonly SALT_ROUNDS = 10;

  constructor(
    private readonly clientRepository: ClientRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<Result<Client, DuplicateEmailError | DuplicateDocumentError | Error>> {
    const emailResult = await this.clientRepository.findByEmail(dto.email);
    if (emailResult.isErr()) return err(emailResult.error);
    if (emailResult.value !== null) {
      return err(new DuplicateEmailError(dto.email));
    }

    const docResult = await this.clientRepository.findByDocumentId(dto.documentId);
    if (docResult.isErr()) return err(docResult.error);
    if (docResult.value !== null) {
      return err(new DuplicateDocumentError(dto.documentId));
    }

    const passwordHash = await bcrypt.hash(dto.password, AuthService.SALT_ROUNDS);

    const client = new Client({
      id: uuidv4(),
      name: dto.name,
      email: dto.email,
      documentId: dto.documentId,
      passwordHash,
      createdAt: new Date(),
    });

    const saveResult = await this.clientRepository.save(client);
    if (saveResult.isErr()) return err(saveResult.error);

    return ok(client);
  }

  async login(
    dto: LoginDto,
  ): Promise<Result<AuthToken, InvalidCredentialsError | Error>> {
    const findResult = await this.clientRepository.findByEmail(dto.email);
    if (findResult.isErr()) return err(findResult.error);

    const client = findResult.value;
    if (!client) {
      return err(new InvalidCredentialsError());
    }

    const passwordValid = await bcrypt.compare(dto.password, client.passwordHash);
    if (!passwordValid) {
      return err(new InvalidCredentialsError());
    }

    const payload = { sub: client.id, email: client.email };
    const accessToken = this.jwtService.sign(payload);

    return ok({ accessToken });
  }
}
