import { ApiProperty } from '@nestjs/swagger';

export class WithdrawalResponseDto {
  @ApiProperty({ description: 'Transaction ID' })
  id!: string;

  @ApiProperty({ description: 'Transaction type', example: 'WITHDRAWAL' })
  type!: string;

  @ApiProperty({ description: 'Amount' })
  amount!: number;

  @ApiProperty({ description: 'Source account ID' })
  sourceAccountId!: string;

  @ApiProperty({ description: 'Transaction status', example: 'PENDING' })
  status!: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
