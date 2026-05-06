import { IsEnum, IsInt, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum';

export class CreateResourceTrackingDto {
  @ApiProperty({ enum: ResourceTrackingStatus, required: false })
  @IsOptional()
  @IsEnum(ResourceTrackingStatus)
  status?: ResourceTrackingStatus;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  userId: number;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  resourceId: number;
}
