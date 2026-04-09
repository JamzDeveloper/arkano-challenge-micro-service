import { Controller, Get, UseGuards, Request, Version } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { GetAccountsQuery } from '../../../../application/queries/v1';
import { AccountListItemDto } from './dto/account-list-item.dto';

@ApiTags('Accounts')
@Controller('accounts')
export class GetAccountsController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all accounts for the authenticated client' })
  @ApiResponse({ status: 200, description: 'Accounts list', type: [AccountListItemDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAccounts(@Request() req: { user: { clientId: string } }): Promise<AccountListItemDto[]> {
    return this.queryBus.execute(new GetAccountsQuery(req.user.clientId));
  }
}
