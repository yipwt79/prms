import { Injectable, Logger, InternalServerErrorException, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resource } from './resource.entity';
import { CreateResourceDto } from './create-resource.dto';
import { UpdateResourceDto } from './update-resource.dto';
import { GetResourceQueryDto } from './get-resource-query.dto';

@Injectable()
export class ResourceService {
  private readonly logger = new Logger(ResourceService.name);

  constructor(
    @InjectRepository(Resource)
    private resourceRepository: Repository<Resource>,
  ) {}

  findAll(): Promise<Resource[]> {
    return this.resourceRepository.find();
  }
  
  findOne(id: number): Promise<Resource | null> {
    return this.resourceRepository.findOne({ 
      where: { id },
    });
  }

  async getResource(query: GetResourceQueryDto): Promise<{ resources: Resource[]; pagination: { page: number; pageSize: number; totalCount: number; totalPages: number } }> {
    const { page, pageSize, sortBy = 'id', sortOrder = 'ASC', filters } = query;
    console.log('filters:', filters);

    const qb = this.resourceRepository.createQueryBuilder('resource');

    if (filters?.name) {
      qb.andWhere('resource.name ILIKE :name', { name: `%${filters.name}%` });
    }

    if (filters?.codes?.length) {
      qb.andWhere('resource.code IN (:...codes)', { codes: filters.codes });
    } else if (filters?.code) {
      qb.andWhere('resource.code = :code', { code: filters.code });
    }

    if (filters?.type) {
      qb.andWhere('resource.type = :type', { type: filters.type });
    }

    const allowedSortFields = ['id', 'name', 'initialQty', 'currentQty', 'type', 'code'];
    const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'id';
    const safeSortOrder = sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    qb.orderBy(`resource.${safeSortBy}`, safeSortOrder)
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const [resources, totalCount] = await qb.getManyAndCount();
    return {
      resources,
      pagination: {
        page,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    };
  }
  
  async createResource(createResourceDto: CreateResourceDto): Promise<Resource> {
    this.logger.log('createResource:', createResourceDto);
    return this.resourceRepository.save(createResourceDto);
  }

  async updateResource(resourceId: number, updateResourceDto: UpdateResourceDto): Promise<Resource> {
    const resource = await this.findOne(resourceId);
    if (!resource) throw new NotFoundException(`Resource with id ${resourceId} not found`);

    try {
      await this.resourceRepository.update(resourceId, updateResourceDto);
      return this.findOne(resourceId);
    } catch (error) {
      this.logger.error('Failed to update resource', error);
      throw new InternalServerErrorException('Failed to update resource');
    }
  }
}
