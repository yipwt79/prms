import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Resource as ResourceEnum, ResourceType } from '@app/common/enums/resource.enum';

export class UpdateResourceDto {
  @ApiProperty({ example: 'Food Station Alpha', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: 'Primary food distribution station', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  // @ApiProperty({ enum: ResourceEnum, required: false })
  // @IsOptional()
  // @IsEnum(ResourceEnum)
  // code?: ResourceEnum;

  // @ApiProperty({ enum: ResourceType, required: false })
  // @IsOptional()
  // @IsEnum(ResourceType)
  // type?: ResourceType;

  @ApiProperty({ example: 100, required: false, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  initialQty?: number;

  @ApiProperty({ example: 100, required: false, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  currentQty?: number;
}
