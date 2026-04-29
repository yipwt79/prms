import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResourceTracking } from './resource-tracking.entity';
import { CreateResourceTrackingDto } from './create-resource-tracking.dto';

@Injectable()
export class ResourceTrackingService {
  private readonly logger = new Logger(ResourceTrackingService.name);

  constructor(
    @InjectRepository(ResourceTracking)
    private resourceTrackingRepository: Repository<ResourceTracking>,
  ) {}

  findAll(): Promise<ResourceTracking[]> {
    return this.resourceTrackingRepository.find();
  }
  
  async createResourceTracking(
    createResourceTrackingDto: CreateResourceTrackingDto,
  ): Promise<ResourceTracking> {
    this.logger.log('createResourceTracking:', createResourceTrackingDto);
    const { userId, resourceId, status } = createResourceTrackingDto;
    const tracking = this.resourceTrackingRepository.create({
      status,
      user: { id: userId },
      resource: { id: resourceId },
    });
    return this.resourceTrackingRepository.save(tracking);
  }
}
