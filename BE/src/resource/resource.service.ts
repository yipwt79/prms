import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resource } from './resource.entity';
import { CreateResourceDto } from './create-resource.dto';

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
  
  async createResource(createResourceDto: CreateResourceDto): Promise<Resource> {
    this.logger.log('createResource:', createResourceDto);
    return this.resourceRepository.save(createResourceDto);
  }
}
