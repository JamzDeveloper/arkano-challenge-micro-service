import { ApiProperty } from '@nestjs/swagger';

export class CreateAccountResponseDto {
  @ApiProperty({ description: 'Account unique identifier' })
  id!: string;

  @ApiProperty({ description: 'Account number' })
  accountNumber!: string;

  @ApiProperty({ description: 'Owner client ID' })
  clientId!: string;

  @ApiProperty({ description: 'Account balance', example: 0 })
  balance!: number;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
