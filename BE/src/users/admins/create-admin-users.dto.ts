import { ArrayMinSize, IsArray, IsInt, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAdminUsersDto {
  @ApiProperty({ example: [1, 2, 3], required: true })
  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  userIds: number[];
}
