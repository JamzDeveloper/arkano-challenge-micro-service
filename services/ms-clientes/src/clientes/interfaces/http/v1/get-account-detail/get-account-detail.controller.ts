import { Controller, Get, Param, UseGuards, Request, Version } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { GetAccountDetailQuery } from '../../../../application/queries/v1';
import { AccountDetailDto } from './dto/account-detail.dto';

@ApiTags('Accounts')
@Controller('accounts')
export class GetAccountDetailController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get(':id')
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get account detail by ID' })
  @ApiResponse({ status: 200, description: 'Account detail', type: AccountDetailDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden — account belongs to another client' })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async getDetail(
    @Param('id') id: string,
    @Request() req: { user: { clientId: string } },
  ): Promise<AccountDetailDto> {
    return this.queryBus.execute(new GetAccountDetailQuery(id, req.user.clientId));
  }
}
