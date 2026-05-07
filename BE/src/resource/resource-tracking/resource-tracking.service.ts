import { Injectable, Logger, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ResourceTracking } from './resource-tracking.entity';
import { CreateResourceTrackingDto } from './create-resource-tracking.dto';
import { GetResourceTrackingQueryDto } from './get-resource-tracking-query.dto';
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum';
import { UpdateResourceTrackingDto } from './update-resource-tracking.dto';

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

  findOne(id: number): Promise<ResourceTracking | null> {
    return this.resourceTrackingRepository.findOne({ 
      where: { id },
    });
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

  queryByFields(filters: {
    userId?: number;
    resourceId?: number;
    status?: ResourceTrackingStatus;
  }): Promise<ResourceTracking[]> {
    const where: Record<string, unknown> = {};
    if (filters.userId !== undefined) where.user = { id: filters.userId };
    if (filters.resourceId !== undefined) where.resource = { id: filters.resourceId };
    if (filters.status !== undefined) where.status = filters.status;
    return this.resourceTrackingRepository.find({ where });
  }

  async getResourceTracking(query: GetResourceTrackingQueryDto): Promise<{
    resourceTrackings: Array<ResourceTracking & { userId: number | null; resourceId: number | null }>;
    pagination: { page: number; pageSize: number; totalCount: number; totalPages: number };
  }> {
    const { page, pageSize, sortBy = 'id', sortOrder = 'ASC', filters } = query;

    const qb = this.resourceTrackingRepository
      .createQueryBuilder('resourceTracking')
      .leftJoin('resourceTracking.user', 'user')
      .leftJoinAndSelect('resourceTracking.resource', 'resource')
      .addSelect([
        'user.id',
        'user.accountUuid',
        'user.fullName',
        'user.username',
        'user.email',
        'user.isActive',
        'user.roles',
        'user.passengerLevel',
      ]);

    if (filters?.userId) {
      qb.andWhere('user.id = :userId', { userId: filters.userId });
    }

    if (filters?.resourceId) {
      qb.andWhere('resource.id = :resourceId', { resourceId: filters.resourceId });
    }

    if (filters?.status) {
      qb.andWhere('resourceTracking.status = :status', { status: filters.status });
    }

    const allowedSortFields = ['id', 'status', 'createdAt', 'updatedAt'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'id';
    const safeSortOrder = sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    qb.orderBy(`resourceTracking.${safeSortBy}`, safeSortOrder)
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [rows, totalCount] = await qb.getManyAndCount();
    const resourceTrackings = rows.map((rt) => ({
      ...rt,
      userId: rt.user?.id ?? null,
      resourceId: rt.resource?.id ?? null,
    }));

    return {
      resourceTrackings,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    };
  }

  async updateResourceTracking(resourceTrackingId: number, updateResourceTrackingDto: UpdateResourceTrackingDto): Promise<ResourceTracking> {
    const resourceTracking = await this.findOne(resourceTrackingId);
    if (!resourceTracking) throw new NotFoundException(`Resource with id ${resourceTrackingId} not found`);

    try {
      await this.resourceTrackingRepository.update(resourceTrackingId, updateResourceTrackingDto);
      return this.findOne(resourceTrackingId);
    } catch (error) {
      this.logger.error('Failed to update resource', error);
      throw new InternalServerErrorException('Failed to update resource');
    }
  }
}
