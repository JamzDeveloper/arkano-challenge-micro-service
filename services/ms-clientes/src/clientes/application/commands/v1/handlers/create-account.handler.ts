import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InternalServerErrorException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateAccountCommand } from '../create-account.command';
import { AccountRepository } from '../../../../domain/repositories/account.repository';
import { EventPublisher } from '../../../services/event-publisher';
import { Account } from '../../../../domain/entities/account.entity';
import { CreateAccountResponseDto } from '../../../../interfaces/http/v1/create-account/dto/create-account-response.dto';

@CommandHandler(CreateAccountCommand)
export class CreateAccountHandler implements ICommandHandler<CreateAccountCommand> {
  constructor(
    private readonly accountRepository: AccountRepository,
    private readonly eventPublisher: EventPublisher,
  ) {}

  private generateAccountNumber(): string {
    const digits = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10));
    return digits.join('');
  }

  async execute(command: CreateAccountCommand): Promise<CreateAccountResponseDto> {
    const now = new Date();
    const account = new Account({
      id: uuidv4(),
      accountNumber: this.generateAccountNumber(),
      clientId: command.clientId,
      balance: 0,
      createdAt: now,
      updatedAt: now,
    });

    const saveResult = await this.accountRepository.save(account);
    if (saveResult.isErr()) {
      throw new InternalServerErrorException('Account creation failed');
    }

    await this.eventPublisher.publishAccountCreated({
      accountId: account.id,
      clientId: account.clientId,
      accountNumber: account.accountNumber,
      initialBalance: account.balance,
    });

    return {
      id: account.id,
      accountNumber: account.accountNumber,
      clientId: account.clientId,
      balance: account.balance,
      createdAt: account.createdAt,
    };
  }
}
