import { Controller, Get, Param, UseGuards, Version } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { GetTransactionExplanationQuery } from '../../../../application/queries/v1';
import { ExplanationResponseDto } from './dto/explanation-response.dto';

@ApiTags('Explanations')
@Controller('explanations')
export class GetTransactionExplanationController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get('transaction/:transactionId')
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get transaction explanation' })
  @ApiResponse({ status: 200, description: 'Transaction explanation', type: ExplanationResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Explanation not found' })
  async getExplanation(
    @Param('transactionId') transactionId: string,
  ): Promise<ExplanationResponseDto> {
    return this.queryBus.execute(
      new GetTransactionExplanationQuery(transactionId),
    );
  }
}
