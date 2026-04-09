import { Controller, Get, Param, UseGuards, Version } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { GetFinancialSummaryQuery } from '../../../../application/queries/v1';
import { SummaryResponseDto } from './dto/summary-response.dto';

@ApiTags('Explanations')
@Controller('explanations')
export class GetFinancialSummaryController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('summary/:accountId')
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get financial summary for an account' })
  @ApiResponse({ status: 200, description: 'Financial summary', type: SummaryResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getSummary(
    @Param('accountId') accountId: string,
  ): Promise<SummaryResponseDto> {
    return this.queryBus.execute(
      new GetFinancialSummaryQuery(accountId),
    );
  }
}
