import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { NotFoundException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { GetTransactionDetailQuery } from '../get-transaction-detail.query';
import { TransactionRepository } from '../../../../domain/repositories/transaction.repository';
import { TransactionDetailDto } from '../../../../interfaces/http/v1/get-transaction-detail/dto/transaction-detail.dto';

@QueryHandler(GetTransactionDetailQuery)
export class GetTransactionDetailHandler implements IQueryHandler<GetTransactionDetailQuery> {
  constructor(private readonly transactionRepository: TransactionRepository) {}

  async execute(query: GetTransactionDetailQuery): Promise<TransactionDetailDto> {
    const result = await this.transactionRepository.findById(query.transactionId);
    if (result.isErr()) {
      throw new InternalServerErrorException('Failed to retrieve transaction detail');
    }

    const transaction = result.value;
    if (!transaction) {
      throw new NotFoundException(`Transaction ${query.transactionId} not found`);
    }

    if (transaction.clientId !== query.clientId) {
      throw new ForbiddenException('Access denied to this transaction');
    }

    return {
      id: transaction.id,
      type: transaction.type,
      amount: transaction.amount,
      sourceAccountId: transaction.sourceAccountId,
      targetAccountId: transaction.targetAccountId,
      status: transaction.status,
      rejectionReason: transaction.rejectionReason,
      clientId: transaction.clientId,
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
    };
  }
}
