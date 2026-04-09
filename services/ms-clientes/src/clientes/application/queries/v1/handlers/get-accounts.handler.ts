import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { InternalServerErrorException } from '@nestjs/common';
import { GetAccountsQuery } from '../get-accounts.query';
import { AccountRepository } from '../../../../domain/repositories/account.repository';
import { AccountListItemDto } from '../../../../interfaces/http/v1/get-accounts/dto/account-list-item.dto';

@QueryHandler(GetAccountsQuery)
export class GetAccountsHandler implements IQueryHandler<GetAccountsQuery> {
  constructor(private readonly accountRepository: AccountRepository) {}

  async execute(query: GetAccountsQuery): Promise<AccountListItemDto[]> {
    const result = await this.accountRepository.findByClientId(query.clientId);

    if (result.isErr()) {
      throw new InternalServerErrorException('Failed to retrieve accounts');
    }

    return result.value.map((account) => ({
      id: account.id,
      accountNumber: account.accountNumber,
      balance: account.balance,
    }));
  }
}
