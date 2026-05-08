import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { User } from '@app/users/user.entity';
import { Resource } from '@app/resource/resource.entity';
import { ResourceTracking } from '@app/resource/resource-tracking/resource-tracking.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Resource, ResourceTracking])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService]
})
export class AnalyticsModule {}
