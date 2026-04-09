import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterRequestDto {
  @ApiProperty({ description: 'Client full name', example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Client email address', example: 'john@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @ApiProperty({ description: 'Client document ID', example: 'DOC-123456' })
  @IsString()
  @IsNotEmpty()
  documentId!: string;

  @ApiProperty({ description: 'Client password (min 6 characters)', example: 'secret123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string;
}
