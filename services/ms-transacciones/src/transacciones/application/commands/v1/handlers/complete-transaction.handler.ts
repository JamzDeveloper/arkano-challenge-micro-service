import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { NotFoundException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { CompleteTransactionCommand } from '../complete-transaction.command';
import { TransactionRepository } from '../../../../domain/repositories/transaction.repository';
import { EventPublisher } from '../../../services/event-publisher';

@CommandHandler(CompleteTransactionCommand)
export class CompleteTransactionHandler implements ICommandHandler<CompleteTransactionCommand> {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly eventPublisher: EventPublisher,
  ) {}

  async execute(command: CompleteTransactionCommand): Promise<void> {
    const findResult = await this.transactionRepository.findById(command.transactionId);
    if (findResult.isErr()) {
      throw new InternalServerErrorException('Failed to find transaction');
    }

    const transaction = findResult.value;
    if (!transaction) {
      throw new NotFoundException(`Transaction ${command.transactionId} not found`);
    }

    const completeResult = transaction.complete();
    if (completeResult.isErr()) {
      throw new ConflictException(completeResult.error.message);
    }

    const saveResult = await this.transactionRepository.save(transaction);
    if (saveResult.isErr()) {
      throw new InternalServerErrorException('Failed to save transaction');
    }

    await this.eventPublisher.publishTransactionCompleted({
      transactionId: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      sourceAccountId: transaction.sourceAccountId,
      targetAccountId: transaction.targetAccountId,
      completedAt: transaction.updatedAt.toISOString(),
    });
  }
}
