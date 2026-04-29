import { Controller, Get, Post, Body, Logger, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { ResourceTrackingService } from './resource-tracking.service';
import { CreateResourceTrackingDto } from './create-resource-tracking.dto';
import { ResourceTracking } from './resource-tracking.entity';
import { JwtAuthGuard } from '@app/auth/jwt-auth.guard';

@ApiTags('resource-tracking')
@Controller('resource-tracking')
export class ResourceTrackingController {
  private readonly logger = new Logger(ResourceTrackingController.name);

  constructor(private resourceTrackingService: ResourceTrackingService) {}

  @ApiOperation({ summary: 'Create a resource tracking entry' })
  @ApiBody({ type: CreateResourceTrackingDto })
  @ApiResponse({ status: 201, description: 'Resource tracking created successfully' })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @UseGuards(JwtAuthGuard)
  @Post()
  createResourceTracking(
    @Body() createResourceTrackingDto: CreateResourceTrackingDto,
  ): Promise<ResourceTracking> {
    this.logger.log('createResourceTracking:', createResourceTrackingDto);
    return this.resourceTrackingService.createResourceTracking(createResourceTrackingDto);
  }

  @ApiOperation({ summary: 'Get all resource trackings' })
  @ApiResponse({ status: 200, description: 'Returns an array of resource trackings' })
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(): any {
    return this.resourceTrackingService.findAll();
  }
}
