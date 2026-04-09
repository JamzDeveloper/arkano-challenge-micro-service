import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus, Version } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { CreateTransferCommand } from '../../../../application/commands/v1';
import { TransferRequestDto } from './dto/transfer-request.dto';
import { TransferResponseDto } from './dto/transfer-response.dto';

@ApiTags('Transactions')
@Controller('transactions')
export class TransferController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('transfer')
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Request a transfer' })
  @ApiResponse({ status: 201, description: 'Transfer transaction created', type: TransferResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid amount or same account transfer' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body() dto: TransferRequestDto,
    @Request() req: { user: { clientId: string } },
  ): Promise<TransferResponseDto> {
    return this.commandBus.execute(
      new CreateTransferCommand(dto.sourceAccountId, dto.targetAccountId, dto.amount, req.user.clientId),
    );
  }
}
