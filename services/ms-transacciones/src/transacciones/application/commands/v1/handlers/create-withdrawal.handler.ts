import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BadRequestException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { CreateWithdrawalCommand } from '../create-withdrawal.command';
import { TransactionRepository } from '../../../../domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '../../../../domain/repositories/account-ownership.repository';
import { EventPublisher } from '../../../services/event-publisher';
import { Transaction } from '../../../../domain/entities/transaction.entity';
import { WithdrawalResponseDto } from '../../../../interfaces/http/v1/withdrawal/dto/withdrawal-response.dto';

@CommandHandler(CreateWithdrawalCommand)
export class CreateWithdrawalHandler implements ICommandHandler<CreateWithdrawalCommand> {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly accountOwnershipRepository: AccountOwnershipRepository,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: CreateWithdrawalCommand): Promise<WithdrawalResponseDto> {
    // Validate account ownership
    const ownershipResult = await this.accountOwnershipRepository.findByAccountId(command.sourceAccountId);
    if (ownershipResult.isOk()) {
      const ownership = ownershipResult.value;
      if (!ownership || ownership.clientId !== command.clientId) {
        throw new ForbiddenException('Account does not belong to the authenticated client');
      }
    }
    const createResult = Transaction.create({
      id: uuidv4(),
      type: 'WITHDRAWAL',
      amount: command.amount,
      sourceAccountId: command.sourceAccountId,
      clientId: command.clientId,
    });

    if (createResult.isErr()) {
      throw new BadRequestException(createResult.error.message);
    }

    const transaction = createResult.value;

    const saveResult = await this.transactionRepository.save(transaction);
    if (saveResult.isErr()) {
      throw new InternalServerErrorException('Failed to create withdrawal transaction');
    }

    await this.eventPublisher.publishTransactionRequested({
      transactionId: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      sourceAccountId: transaction.sourceAccountId,
      clientId: transaction.clientId,
    });

    return {
      id: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      sourceAccountId: transaction.sourceAccountId!,
      status: transaction.status,
      createdAt: transaction.createdAt,
    };
  }
}
