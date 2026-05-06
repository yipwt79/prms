import { Module } from '@nestjs/common';
import { ResourceController } from './resource.controller';
import { TypeOrmModule } from '@nestjs/typeorm'
import { Resource } from './resource.entity';
import { ResourceTracking } from './resource-tracking/resource-tracking.entity';
import { ResourceService } from './resource.service';
import { ResourceTrackingController } from './resource-tracking/resource-tracking.controller';
import { ResourceTrackingService } from './resource-tracking/resource-tracking.service';
// import { ResourceRuleStrategyFactory } from './resource-rule.strategy';

@Module({
  imports: [
      TypeOrmModule.forFeature([
        Resource, ResourceTracking
      ]),
    ],
  controllers: [ResourceController, ResourceTrackingController],
  providers: [ResourceService, ResourceTrackingService],
  exports: [
    ResourceService, 
    ResourceTrackingService, 
    // ResourceRuleStrategyFactory
  ],
})
export class ResourceModule {}
