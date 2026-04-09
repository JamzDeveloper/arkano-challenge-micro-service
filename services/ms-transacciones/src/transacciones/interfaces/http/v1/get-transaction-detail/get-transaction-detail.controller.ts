import { Controller, Get, Param, UseGuards, Request, Version } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { GetTransactionDetailQuery } from '../../../../application/queries/v1';
import { TransactionDetailDto } from './dto/transaction-detail.dto';

@ApiTags('Transactions')
@Controller('transactions')
export class GetTransactionDetailController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get(':id')
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get transaction detail by ID' })
  @ApiResponse({ status: 200, description: 'Transaction detail', type: TransactionDetailDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden — transaction belongs to another client' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async getDetail(
    @Param('id') id: string,
    @Request() req: { user: { clientId: string } },
  ): Promise<TransactionDetailDto> {
    return this.queryBus.execute(
      new GetTransactionDetailQuery(id, req.user.clientId),
    );
  }
}
