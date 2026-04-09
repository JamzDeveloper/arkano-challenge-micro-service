import { ApiProperty } from '@nestjs/swagger';

export class DepositResponseDto {
  @ApiProperty({ description: 'Transaction ID' })
  id!: string;

  @ApiProperty({ description: 'Transaction type', example: 'DEPOSIT' })
  type!: string;

  @ApiProperty({ description: 'Amount' })
  amount!: number;

  @ApiProperty({ description: 'Target account ID' })
  targetAccountId!: string;

  @ApiProperty({ description: 'Transaction status', example: 'PENDING' })
  status!: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
