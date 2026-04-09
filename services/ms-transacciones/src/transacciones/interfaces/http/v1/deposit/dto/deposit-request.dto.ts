import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsUUID } from 'class-validator';

export class DepositRequestDto {
  @ApiProperty({ description: 'Target account ID (UUID)', example: 'f1b906d9-c611-4e4c-a8d2-a23164701029' })
  @IsUUID()
  @IsNotEmpty()
  targetAccountId!: string;

  @ApiProperty({ description: 'Deposit amount', example: 100.0 })
  @IsNumber()
  @IsPositive()
  amount!: number;
}
