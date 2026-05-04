import { IsEmail, IsOptional, IsBoolean, IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PassengerLevel } from '@app/common/enums/passengerLevel.enum';

export class UpdateUserDto {
  @ApiProperty({ example: 'John Doe', required: false })
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiProperty({ example: 'johndoe', required: false })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiProperty({ example: 'john@example.com', required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: 'secret123', required: false })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ example: PassengerLevel.Silver, enum: PassengerLevel, required: false })
  @IsOptional()
  @IsEnum(PassengerLevel)
  passengerLevel?: PassengerLevel;

  @ApiProperty({ example: 'refresh-token', required: false })
  @IsOptional()
  @IsString()
  refreshToken?: string;

}
