import { Controller, Get, Param, UseGuards, Request, Version } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { GetTransactionsByAccountQuery } from '../../../../application/queries/v1';
import { TransactionListItemDto } from './dto/transaction-list-item.dto';

@ApiTags('Transactions')
@Controller('transactions')
export class GetTransactionsByAccountController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('account/:accountId')
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get transaction history by account' })
  @ApiResponse({ status: 200, description: 'Transaction list', type: [TransactionListItemDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden — account belongs to another client' })
  async getByAccount(
    @Param('accountId') accountId: string,
    @Request() req: { user: { clientId: string } },
  ): Promise<TransactionListItemDto[]> {
    return this.queryBus.execute(
      new GetTransactionsByAccountQuery(accountId, req.user.clientId),
    );
  }
}
