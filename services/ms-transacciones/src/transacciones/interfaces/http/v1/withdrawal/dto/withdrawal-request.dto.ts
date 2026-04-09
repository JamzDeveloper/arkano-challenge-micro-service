import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsUUID } from 'class-validator';

export class WithdrawalRequestDto {
  @ApiProperty({ description: 'Source account ID (UUID)', example: 'f1b906d9-c611-4e4c-a8d2-a23164701029' })
  @IsUUID()
  @IsNotEmpty()
  sourceAccountId!: string;

  @ApiProperty({ description: 'Withdrawal amount', example: 50.0 })
  @IsNumber()
  @IsPositive()
  amount!: number;
}
