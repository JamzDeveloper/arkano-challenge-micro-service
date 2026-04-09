import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateDepositCommand } from '../create-deposit.command';
import { TransactionRepository } from '../../../../domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '../../../../domain/repositories/account-ownership.repository';
import { EventPublisher } from '../../../services/event-publisher';
import { Transaction } from '../../../../domain/entities/transaction.entity';
import { DepositResponseDto } from '../../../../interfaces/http/v1/deposit/dto/deposit-response.dto';

@CommandHandler(CreateDepositCommand)
export class CreateDepositHandler implements ICommandHandler<CreateDepositCommand> {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly accountOwnershipRepository: AccountOwnershipRepository,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: CreateDepositCommand): Promise<DepositResponseDto> {
    // Validate target account exists in ownership table
    const ownershipResult = await this.accountOwnershipRepository.findByAccountId(command.targetAccountId);
    if (ownershipResult.isOk() && !ownershipResult.value) {
      throw new BadRequestException('Target account does not exist');
    }
    const createResult = Transaction.create({
      id: uuidv4(),
      type: 'DEPOSIT',
      amount: command.amount,
      targetAccountId: command.targetAccountId,
      clientId: command.clientId,
    });

    if (createResult.isErr()) {
      throw new BadRequestException(createResult.error.message);
    }

    const transaction = createResult.value;

    const saveResult = await this.transactionRepository.save(transaction);
    if (saveResult.isErr()) {
      throw new InternalServerErrorException('Failed to create deposit transaction');
    }

    await this.eventPublisher.publishTransactionRequested({
      transactionId: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      targetAccountId: transaction.targetAccountId,
      clientId: transaction.clientId,
    });

    return {
      id: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      targetAccountId: transaction.targetAccountId!,
      status: transaction.status,
      createdAt: transaction.createdAt,
    };
  }
}
