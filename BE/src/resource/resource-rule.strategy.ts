import { Resource } from "./resource.entity";
import { ActionAccessDto } from '@app/passengers/action-access.dto';
import { UpdateResourceDto } from './update-resource.dto';
import { CreateResourceTrackingDto } from "./resource-tracking/create-resource-tracking.dto";
import { ResourceService } from "./resource.service";
import { ResourceTrackingService } from "./resource-tracking/resource-tracking.service";
import { User } from "@app/users/user.entity";
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum';
import { UpdateResourceTrackingDto } from "./resource-tracking/update-resource-tracking.dto";

interface ResourceRuleStrategy {
  validate(user?: User): Promise<{
    error?: string;
    message?: string;
  }>;
  initiateAccess(user: User): any;
  updateAccess(user: User): Promise<any>;
}

// class FoodStationsResourceRule implements ResourceRuleStrategy {
class ConsumptionResourceRule implements ResourceRuleStrategy {
  constructor(
    private resource: Resource,
    private actionAccessDto: ActionAccessDto,
    private resourceService: ResourceService,
    private resourceTrackingService: ResourceTrackingService,
  ) {}

  async validate(): Promise<{
    error?: string;
    message?: string;
  }> {
    if (this.resource.currentQty < this.actionAccessDto.qty) {
      return { "error": "Validation failed: insufficient resource quantity" };
    }
    return { "message": "Validation passes" };
  }

  initiateAccess(user: User) {
    // 1. Deduct & update Resource.currentQty
    const updateResourceDto: UpdateResourceDto = {
      currentQty: this.resource.currentQty - this.actionAccessDto.qty,
    }
    this.resourceService.updateResource(this.resource.id, updateResourceDto);

    // 2. Add a ResourceTracking record
    const createResourceTrackingDto: CreateResourceTrackingDto = {
      status: this.actionAccessDto.resourceTrackingStatus,
      userId: user.id,
      resourceId: this.resource.id,
    }
    this.resourceTrackingService.createResourceTracking(createResourceTrackingDto);

    return { "message": "Resource access initiated" };
  }

  updateAccess(user: User): Promise<any> {
    // not implemented
    return;
  }
}

class PaxResourceRule implements ResourceRuleStrategy {
  constructor(
    private resource: Resource,
    private actionAccessDto: ActionAccessDto,
    private resourceService: ResourceService,
    private resourceTrackingService: ResourceTrackingService,
  ) {}

  async validate(user: User): Promise<{
    error?: string;
    message?: string;
  }> {
    if (this.resource.currentQty < this.actionAccessDto.qty) {
      return { "error": "Validation failed: insufficient resource quantity" };
    }

    const data = await this.resourceTrackingService.queryByFields({
      userId: user.id,
      resourceId: this.resource.id,
      status: ResourceTrackingStatus.InUse,
    });
    if (data.length > 0) {
      return { "error": "Validation failed: only one usage per pax at one time" };
    }

    return { "message": "Validation passes" };
  }

  initiateAccess(user: User): any {
    // 1. Deduct & update Resource.currentQty
    const updateResourceDto: UpdateResourceDto = {
      currentQty: this.resource.currentQty - this.actionAccessDto.qty,
    }
    this.resourceService.updateResource(this.resource.id, updateResourceDto);

    // 2. Add a ResourceTracking record
    const createResourceTrackingDto: CreateResourceTrackingDto = {
      status: this.actionAccessDto.resourceTrackingStatus,
      userId: user.id,
      resourceId: this.resource.id,
    }
    this.resourceTrackingService.createResourceTracking(createResourceTrackingDto);

    return { "message": "Resource access initiated" };
  }

  async updateAccess(user: User): Promise<any> {
    //1. Find ResourceTracking with status: in_use, resourceId, and userId
    const data = await this.resourceTrackingService.queryByFields({
      userId: user.id,
      resourceId: this.resource.id,
      status: ResourceTrackingStatus.InUse,
    });

    if (data.length === 0) {
      return { "error": "This resource is currently not in use" };
    }

    const resourceTracking = data[0];

    // 2. Update ResourceTracking.status to 'usage_completed'
    const updateResourceTrackingDto: UpdateResourceTrackingDto = {
      status: ResourceTrackingStatus.UsageCompleted
    }
    await this.resourceTrackingService.updateResourceTracking(resourceTracking.id, updateResourceTrackingDto);

    // 3. Add back qty 1 to Resource.currentQty
    const updateResourceDto: UpdateResourceDto = {
      currentQty: this.resource.currentQty + 1,
    }
    this.resourceService.updateResource(this.resource.id, updateResourceDto);

    return { "message": "Resource access updated" }
  }

}


export class ResourceRuleStrategyFactory {
  private static registry: Map<string, new (
    resource: Resource, 
    actionAccessDto: ActionAccessDto, 
    resourceService: ResourceService,
    resourceTrackingService: ResourceTrackingService
  ) => ResourceRuleStrategy> = new Map<string, new (
    resource: Resource,
    actionAccessDto: ActionAccessDto,
    resourceService: ResourceService,
    resourceTrackingService: ResourceTrackingService
  ) => ResourceRuleStrategy>([
    ["adv_medical_bay", PaxResourceRule],
    ["basic_hygiene_pods", PaxResourceRule],
    ["fitness_center", PaxResourceRule],
    ["food_stations", ConsumptionResourceRule],
    
    ["luxury_o2_pods", PaxResourceRule],
    ["medical_bay", PaxResourceRule],
    ["o2_refill_units", ConsumptionResourceRule],
    ["private_cabins", PaxResourceRule],

    ["sleeping_pods", PaxResourceRule],
    ["vip_rec_deck", PaxResourceRule],
  ]);

  static create(
    type: string,
    resource: Resource,
    actionAccessDto: ActionAccessDto,
    resourceService: ResourceService,
    resourceTrackingService: ResourceTrackingService,
  ): ResourceRuleStrategy {
    const ResourceRuleStrategyClass = this.registry.get(type);
    if (!ResourceRuleStrategyClass) {
      throw new Error(`Unknown resource type: "${type}". Available: ${[...this.registry.keys()].join(", ")}`);
    }
    return new ResourceRuleStrategyClass(resource, actionAccessDto, resourceService, resourceTrackingService);
  }

  // Allows registering new types at runtime
  static register(type: string, ctor: new () => ResourceRuleStrategy): void {
    this.registry.set(type, ctor);
  }
}