import { ApiProperty } from '@nestjs/swagger';

export class AccountListItemDto {
  @ApiProperty({ description: 'Account unique identifier' })
  id!: string;

  @ApiProperty({ description: 'Account number' })
  accountNumber!: string;

  @ApiProperty({ description: 'Account balance' })
  balance!: number;
}
