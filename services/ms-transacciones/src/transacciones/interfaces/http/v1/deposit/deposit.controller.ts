import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus, Version } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { CreateDepositCommand } from '../../../../application/commands/v1';
import { DepositRequestDto } from './dto/deposit-request.dto';
import { DepositResponseDto } from './dto/deposit-response.dto';

@ApiTags('Transactions')
@Controller('transactions')
export class DepositController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('deposit')
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Request a deposit' })
  @ApiResponse({ status: 201, description: 'Deposit transaction created', type: DepositResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid amount' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body() dto: DepositRequestDto,
    @Request() req: { user: { clientId: string } },
  ): Promise<DepositResponseDto> {
    return this.commandBus.execute(
      new CreateDepositCommand(dto.targetAccountId, dto.amount, req.user.clientId),
    );
  }
}
