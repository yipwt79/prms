import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum';

export interface GetResourceTrackingFilters {
  status?: ResourceTrackingStatus;
  userId?: number;
  resourceId?: number;
}

export class GetResourceTrackingQueryDto {
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page: number = 1;

  @IsNumber()
  @Min(1)
  @Type(() => Number)
  pageSize: number = 10;

  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: string;

  filters?: GetResourceTrackingFilters;
}
