import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TransactionDetailDto {
  @ApiProperty({ description: 'Transaction ID' })
  id!: string;

  @ApiProperty({ description: 'Transaction type' })
  type!: string;

  @ApiProperty({ description: 'Amount' })
  amount!: number;

  @ApiPropertyOptional({ description: 'Source account ID' })
  sourceAccountId?: string;

  @ApiPropertyOptional({ description: 'Target account ID' })
  targetAccountId?: string;

  @ApiProperty({ description: 'Transaction status' })
  status!: string;

  @ApiPropertyOptional({ description: 'Rejection reason' })
  rejectionReason?: string;

  @ApiProperty({ description: 'Client ID' })
  clientId!: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt!: Date;
}
