import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsUUID } from 'class-validator';

export class TransferRequestDto {
  @ApiProperty({ description: 'Source account ID (UUID)', example: 'f1b906d9-c611-4e4c-a8d2-a23164701029' })
  @IsUUID()
  @IsNotEmpty()
  sourceAccountId!: string;

  @ApiProperty({ description: 'Target account ID (UUID)', example: 'bb35dda8-9aa2-4a08-8373-1b2c2f1db149' })
  @IsUUID()
  @IsNotEmpty()
  targetAccountId!: string;

  @ApiProperty({ description: 'Transfer amount', example: 200.0 })
  @IsNumber()
  @IsPositive()
  amount!: number;
}
