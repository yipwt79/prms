import { Test, TestingModule } from '@nestjs/testing';
import { ResourceTrackingController } from './resource-tracking.controller';

describe('ResourceTrackingController', () => {
  let controller: ResourceTrackingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResourceTrackingController],
    }).compile();

    controller = module.get<ResourceTrackingController>(ResourceTrackingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
