import { IsEmail, IsNotEmpty, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {

  @ApiProperty({ example: 'secret123' })
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'secret123' })
  password?: string;

  @ApiProperty({ example: 'John' })
  fullName?: string;

  @ApiProperty({ example: 'refresh-token' })
  refreshToken?: string | null;

}
