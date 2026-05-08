import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from './analytics.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '@app/users/user.entity';
import { Resource } from '@app/resource/resource.entity';
import { ResourceTracking } from '@app/resource/resource-tracking/resource-tracking.entity';

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: getRepositoryToken(User), useValue: {} },
        { provide: getRepositoryToken(ResourceTracking), useValue: {} },
        { provide: getRepositoryToken(Resource), useValue: {} },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
