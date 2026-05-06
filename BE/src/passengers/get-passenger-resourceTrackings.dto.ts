import { IsOptional, IsNotEmpty, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum';

export class GetPassengerResourceTrackingsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  resourceId?: number;

  @IsOptional()
  status?: ResourceTrackingStatus;
}