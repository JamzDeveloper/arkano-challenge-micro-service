import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus, Version } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { CreateWithdrawalCommand } from '../../../../application/commands/v1';
import { WithdrawalRequestDto } from './dto/withdrawal-request.dto';
import { WithdrawalResponseDto } from './dto/withdrawal-response.dto';

@ApiTags('Transactions')
@Controller('transactions')
export class WithdrawalController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('withdrawal')
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Request a withdrawal' })
  @ApiResponse({ status: 201, description: 'Withdrawal transaction created', type: WithdrawalResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid amount' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body() dto: WithdrawalRequestDto,
    @Request() req: { user: { clientId: string } },
  ): Promise<WithdrawalResponseDto> {
    return this.commandBus.execute(
      new CreateWithdrawalCommand(dto.sourceAccountId, dto.amount, req.user.clientId),
    );
  }
}
