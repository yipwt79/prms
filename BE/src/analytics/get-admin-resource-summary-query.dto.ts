import { IsEnum, IsString } from 'class-validator';
import { Resource as ResourceCode } from '@app/common/enums/resource.enum';

export class GetAdminResourceSummaryQueryDto {
  @IsString()
  @IsEnum(ResourceCode)
  code?: string;
}
