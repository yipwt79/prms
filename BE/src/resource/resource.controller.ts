import { Controller, Post, Get, Body, Logger, UseGuards, } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { ResourceService } from './resource.service';
import { CreateResourceDto } from './create-resource.dto';
import { Resource } from './resource.entity';
import { Roles } from '@app/common/decorators/roles.decorator';
import { Role } from '@app/common/enums/role.enum';
import { JwtAuthGuard } from '@app/auth/jwt-auth.guard';
import { RolesGuard } from '@app/auth/roles.guard';

@ApiTags('resource')
@Controller('resource')
export class ResourceController {
  private readonly logger = new Logger(ResourceController.name);

  constructor(private resourceService: ResourceService) {}

  @ApiOperation({ summary: 'Get all resources' })
  @ApiResponse({ status: 200, description: 'Returns an array of resources' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get()
  findAll(): any {
    return this.resourceService.findAll();
  }

  @ApiOperation({ summary: 'Create a new resource' })
  @ApiBody({ type: CreateResourceDto })
  @ApiResponse({ status: 201, description: 'Resource created successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @Roles(Role.Admin)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post()
  createResource(@Body() createResourceDto: CreateResourceDto): Promise<Resource> {
    this.logger.log('createResource:', createResourceDto);
    return this.resourceService.createResource(createResourceDto);
  }
}
