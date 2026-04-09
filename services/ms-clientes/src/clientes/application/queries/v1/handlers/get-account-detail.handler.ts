import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { NotFoundException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';
import { GetAccountDetailQuery } from '../get-account-detail.query';
import { AccountRepository } from '../../../../domain/repositories/account.repository';
import { AccountDetailDto } from '../../../../interfaces/http/v1/get-account-detail/dto/account-detail.dto';

@QueryHandler(GetAccountDetailQuery)
export class GetAccountDetailHandler implements IQueryHandler<GetAccountDetailQuery> {
  constructor(private readonly accountRepository: AccountRepository) {}

  async execute(query: GetAccountDetailQuery): Promise<AccountDetailDto> {
    const result = await this.accountRepository.findById(query.accountId);

    if (result.isErr()) {
      throw new InternalServerErrorException('Failed to retrieve account detail');
    }

    const account = result.value;
    if (!account) {
      throw new NotFoundException(`Account ${query.accountId} not found`);
    }

    if (account.clientId !== query.clientId) {
      throw new ForbiddenException('Access denied to this account');
    }

    return {
      id: account.id,
      accountNumber: account.accountNumber,
      clientId: account.clientId,
      balance: account.balance,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
    };
  }
}
