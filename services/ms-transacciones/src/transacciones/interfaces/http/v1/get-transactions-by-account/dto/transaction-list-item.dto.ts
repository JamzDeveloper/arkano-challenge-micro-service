import { ApiProperty } from '@nestjs/swagger';

export class TransactionListItemDto {
  @ApiProperty({ description: 'Transaction ID' })
  id!: string;

  @ApiProperty({ description: 'Transaction type' })
  type!: string;

  @ApiProperty({ description: 'Amount' })
  amount!: number;

  @ApiProperty({ description: 'Transaction status' })
  status!: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
