import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Min, IsEnum } from 'class-validator';
import { Role } from '@app/common/enums/role.enum';

export interface GetUsersFilters {
  fullName?: string;
  passengerLevel?: string;
  role?: Role
}

export class GetUsersQueryDto {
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

  filters?: GetUsersFilters;
}
