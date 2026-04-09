import { ApiProperty } from '@nestjs/swagger';

export class SummaryResponseDto {
  @ApiProperty({ description: 'Account ID' })
  accountId!: string;

  @ApiProperty({ description: 'Financial summary text in natural language' })
  summary!: string;

  @ApiProperty({ description: 'Timestamp when the summary was generated' })
  generatedAt!: Date;
}
