import { Test, TestingModule } from '@nestjs/testing';
import { PassengersService } from './passengers.service';
import { ConfigService } from '@nestjs/config';
import { ResourceService } from '@app/resource/resource.service';
import { ResourceTrackingService } from '@app/resource/resource-tracking/resource-tracking.service';

describe('PassengersService', () => {
  let service: PassengersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PassengersService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: ResourceService, useValue: {} },
        { provide: ResourceTrackingService, useValue: {} },
      ],
    }).compile();

    service = module.get<PassengersService>(PassengersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
