import { Controller, Post, UseGuards, Request, HttpCode, HttpStatus, Version } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../infrastructure/auth/jwt-auth.guard';
import { CreateAccountCommand } from '../../../../application/commands/v1';
import { CreateAccountResponseDto } from './dto/create-account-response.dto';

@ApiTags('Accounts')
@Controller('accounts')
export class CreateAccountController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  @Version('1')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new bank account' })
  @ApiResponse({ status: 201, description: 'Account created successfully', type: CreateAccountResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Request() req: { user: { clientId: string } }): Promise<CreateAccountResponseDto> {
    return this.commandBus.execute(new CreateAccountCommand(req.user.clientId));
  }
}
