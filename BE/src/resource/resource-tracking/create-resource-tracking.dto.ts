import { IsEnum, IsInt, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ResourceTracking as ResourceTrackingEnum } from '@app/common/enums/resource.enum';

export class CreateResourceTrackingDto {
  @ApiProperty({ enum: ResourceTrackingEnum, required: false })
  @IsOptional()
  @IsEnum(ResourceTrackingEnum)
  status?: ResourceTrackingEnum;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  userId: number;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  @IsInt()
  resourceId: number;
}
