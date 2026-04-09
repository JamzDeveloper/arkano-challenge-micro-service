import { ApiProperty } from '@nestjs/swagger';

export class RegisterResponseDto {
  @ApiProperty({ description: 'Client unique identifier' })
  id!: string;

  @ApiProperty({ description: 'Client full name' })
  name!: string;

  @ApiProperty({ description: 'Client email address' })
  email!: string;

  @ApiProperty({ description: 'Client document ID' })
  documentId!: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
