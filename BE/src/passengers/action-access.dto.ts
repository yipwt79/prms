import { ResourceTrackingStatus } from "@app/common/enums/resource.enum";
import { IsNotEmpty, IsInt } from 'class-validator';

export class ActionAccessDto {
  @IsNotEmpty()
  resourceTrackingStatus: ResourceTrackingStatus;

  @IsNotEmpty()
  eventType: 'initiate-access' | 'update-access'

  @IsInt()
  qty: number = 1
}