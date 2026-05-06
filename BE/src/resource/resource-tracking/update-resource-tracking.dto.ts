import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum'

export class UpdateResourceTrackingDto {
  @ApiProperty({ example: 'in_use', required: true })
  @IsEnum(ResourceTrackingStatus)
  status?: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  userId?: number

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsInt()
  resourceId?: number;
}
