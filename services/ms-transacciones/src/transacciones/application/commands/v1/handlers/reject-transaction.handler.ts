import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { NotFoundException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { RejectTransactionCommand } from '../reject-transaction.command';
import { TransactionRepository } from '../../../../domain/repositories/transaction.repository';
import { EventPublisher } from '../../../services/event-publisher';

@CommandHandler(RejectTransactionCommand)
export class RejectTransactionHandler implements ICommandHandler<RejectTransactionCommand> {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: RejectTransactionCommand): Promise<void> {
    const findResult = await this.transactionRepository.findById(command.transactionId);
    if (findResult.isErr()) {
      throw new InternalServerErrorException('Failed to find transaction');
    }

    const transaction = findResult.value;
    if (!transaction) {
      throw new NotFoundException(`Transaction ${command.transactionId} not found`);
    }

    const rejectResult = transaction.reject(command.reason);
    if (rejectResult.isErr()) {
      throw new ConflictException(rejectResult.error.message);
    }

    const saveResult = await this.transactionRepository.save(transaction);
    if (saveResult.isErr()) {
      throw new InternalServerErrorException('Failed to save transaction');
    }

    await this.eventPublisher.publishTransactionRejected({
      transactionId: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      reason: command.reason,
      rejectedAt: transaction.updatedAt.toISOString(),
    });
  }
}
