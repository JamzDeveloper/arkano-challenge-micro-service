import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BadRequestException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateTransferCommand } from '../create-transfer.command';
import { TransactionRepository } from '../../../../domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '../../../../domain/repositories/account-ownership.repository';
import { EventPublisher } from '../../../services/event-publisher';
import { Transaction } from '../../../../domain/entities/transaction.entity';
import { TransferResponseDto } from '../../../../interfaces/http/v1/transfer/dto/transfer-response.dto';

@CommandHandler(CreateTransferCommand)
export class CreateTransferHandler implements ICommandHandler<CreateTransferCommand> {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly accountOwnershipRepository: AccountOwnershipRepository,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: CreateTransferCommand): Promise<TransferResponseDto> {
    // Validate source account ownership
    const sourceOwnership = await this.accountOwnershipRepository.findByAccountId(command.sourceAccountId);
    if (sourceOwnership.isOk()) {
      const ownership = sourceOwnership.value;
      if (!ownership || ownership.clientId !== command.clientId) {
        throw new ForbiddenException('Source account does not belong to the authenticated client');
      }
    }

    // Validate target account exists
    const targetOwnership = await this.accountOwnershipRepository.findByAccountId(command.targetAccountId);
    if (targetOwnership.isOk() && !targetOwnership.value) {
      throw new BadRequestException('Target account does not exist');
    }
    const createResult = Transaction.create({
      id: uuidv4(),
      type: 'TRANSFER',
      amount: command.amount,
      sourceAccountId: command.sourceAccountId,
      targetAccountId: command.targetAccountId,
      clientId: command.clientId,
    });

    if (createResult.isErr()) {
      throw new BadRequestException(createResult.error.message);
    }

    const transaction = createResult.value;

    const saveResult = await this.transactionRepository.save(transaction);
    if (saveResult.isErr()) {
      throw new InternalServerErrorException('Failed to create transfer transaction');
    }

    await this.eventPublisher.publishTransactionRequested({
      transactionId: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      sourceAccountId: transaction.sourceAccountId,
      targetAccountId: transaction.targetAccountId,
      clientId: transaction.clientId,
    });

    return {
      id: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      sourceAccountId: transaction.sourceAccountId!,
      targetAccountId: transaction.targetAccountId!,
      status: transaction.status,
      createdAt: transaction.createdAt,
    };
  }
}
