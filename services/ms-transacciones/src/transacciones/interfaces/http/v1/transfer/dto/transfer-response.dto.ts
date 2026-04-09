import { ApiProperty } from '@nestjs/swagger';

export class TransferResponseDto {
  @ApiProperty({ description: 'Transaction ID' })
  id!: string;

  @ApiProperty({ description: 'Transaction type', example: 'TRANSFER' })
  type!: string;

  @ApiProperty({ description: 'Amount' })
  amount!: number;

  @ApiProperty({ description: 'Source account ID' })
  sourceAccountId!: string;

  @ApiProperty({ description: 'Target account ID' })
  targetAccountId!: string;

  @ApiProperty({ description: 'Transaction status', example: 'PENDING' })
  status!: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
