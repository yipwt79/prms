import { IsEmail, IsNotEmpty, ValidateIf, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PassengerLevel } from '@app/common/enums/passengerLevel.enum';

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

  @ApiProperty({ example: PassengerLevel.Silver, enum: PassengerLevel, required: false })
  @IsOptional()
  @IsEnum(PassengerLevel)
  passengerLevel?: PassengerLevel;
}
