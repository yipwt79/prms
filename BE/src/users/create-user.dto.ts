import { IsEmail, IsNotEmpty, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {

  @ApiProperty({ example: 'johndoe', required: true })
  @ValidateIf(o => !o.email)
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: 'john@example.com', required: false })
  @IsNotEmpty()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'secret123' })
  @IsNotEmpty()
  password: string;

  @ApiProperty({ example: 'John', required: true })
  @IsNotEmpty()
  fullName: string;

}
