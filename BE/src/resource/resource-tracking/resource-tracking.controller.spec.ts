import { Test, TestingModule } from '@nestjs/testing';
import { ResourceTrackingController } from './resource-tracking.controller';
import { ResourceTrackingService } from './resource-tracking.service';

describe('ResourceTrackingController', () => {
  let controller: ResourceTrackingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResourceTrackingController],
      providers: [
        { provide: ResourceTrackingService, useValue: {} },
      ],
    }).compile();

    controller = module.get<ResourceTrackingController>(ResourceTrackingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
