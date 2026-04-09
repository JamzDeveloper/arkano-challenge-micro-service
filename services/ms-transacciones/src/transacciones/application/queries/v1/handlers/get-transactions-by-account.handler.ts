import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { GetTransactionsByAccountQuery } from '../get-transactions-by-account.query';
import { TransactionRepository } from '../../../../domain/repositories/transaction.repository';
import { AccountOwnershipRepository } from '../../../../domain/repositories/account-ownership.repository';
import { TransactionListItemDto } from '../../../../interfaces/http/v1/get-transactions-by-account/dto/transaction-list-item.dto';

@QueryHandler(GetTransactionsByAccountQuery)
export class GetTransactionsByAccountHandler implements IQueryHandler<GetTransactionsByAccountQuery> {
  constructor(
    private readonly transactionRepository: TransactionRepository,
    private readonly accountOwnershipRepository: AccountOwnershipRepository,
  ) {}

  async execute(query: GetTransactionsByAccountQuery): Promise<TransactionListItemDto[]> {
    const ownershipResult = await this.accountOwnershipRepository.findByAccountId(query.accountId);
    if (ownershipResult.isErr()) {
      throw new InternalServerErrorException('Failed to verify account ownership');
    }

    const ownership = ownershipResult.value;
    if (!ownership || ownership.clientId !== query.clientId) {
      throw new ForbiddenException('Access denied to this account');
    }

    const result = await this.transactionRepository.findByAccountId(query.accountId);
    if (result.isErr()) {
      throw new InternalServerErrorException('Failed to retrieve transactions');
    }

    return result.value.map((tx) => ({
      id: tx.id,
      type: tx.type,
      amount: tx.amount,
      status: tx.status,
      createdAt: tx.createdAt,
    }));
  }
}
