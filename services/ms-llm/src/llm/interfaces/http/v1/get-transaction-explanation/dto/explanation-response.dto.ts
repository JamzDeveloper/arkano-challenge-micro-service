import { ApiProperty } from '@nestjs/swagger';

export class ExplanationResponseDto {
  @ApiProperty({ description: 'Explanation ID' })
  id!: string;

  @ApiProperty({ description: 'Transaction ID' })
  transactionId!: string;

  @ApiProperty({ description: 'Transaction type (DEPOSIT, WITHDRAWAL, TRANSFER)' })
  transactionType!: string;

  @ApiProperty({ description: 'Human-readable explanation text' })
  explanationText!: string;

  @ApiProperty({ description: 'Event type (COMPLETED or REJECTED)' })
  eventType!: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
