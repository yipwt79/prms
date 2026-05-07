import { ArrayMaxSize, IsArray, IsInt, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateAdminUsersDto {
  @ApiProperty({ example: [1, 2, 3], required: true })
  @IsNotEmpty()
  @IsArray()
  @ArrayMaxSize(2)
  @IsInt({ each: true })
  userIdsRemove: number[];
}
