import { ApiProperty } from '@nestjs/swagger';

export class AccountDetailDto {
  @ApiProperty({ description: 'Account unique identifier' })
  id!: string;

  @ApiProperty({ description: 'Account number' })
  accountNumber!: string;

  @ApiProperty({ description: 'Owner client ID' })
  clientId!: string;

  @ApiProperty({ description: 'Account balance' })
  balance!: number;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt!: Date;
}
