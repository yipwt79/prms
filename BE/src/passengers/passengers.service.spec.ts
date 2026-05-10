import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassengersService } from './passengers.service';
import { ResourceService } from '@app/resource/resource.service';
import { ResourceTrackingService } from '@app/resource/resource-tracking/resource-tracking.service';
import { PassengerLevel } from '@app/common/enums/passengerLevel.enum';
import { ResourceTrackingStatus, ResourceType } from '@app/common/enums/resource.enum';

const silverUser: any = { id: 1, passengerLevel: PassengerLevel.Silver };
const goldUser: any = { id: 2, passengerLevel: PassengerLevel.Gold };
const platinumUser: any = { id: 3, passengerLevel: PassengerLevel.Platinum };

const consumptionResource: any = {
  id: 10,
  name: 'Food Stations',
  code: 'food_stations',
  type: ResourceType.Consumption,
  currentQty: 50,
  initialQty: 100,
};

const paxResource: any = {
  id: 20,
  name: 'Sleeping Pods',
  code: 'sleeping_pods',
  type: ResourceType.Pax,
  currentQty: 5,
  initialQty: 10,
};

const emptyPagination = { page: 1, pageSize: 999, totalCount: 0, totalPages: 0 };

describe('PassengersService', () => {
  let service: PassengersService;
  let resourceService: jest.Mocked<ResourceService>;
  let resourceTrackingService: jest.Mocked<ResourceTrackingService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PassengersService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        {
          provide: ResourceService,
          useValue: {
            getResource: jest.fn(),
            findOne: jest.fn(),
            updateResource: jest.fn(),
          },
        },
        {
          provide: ResourceTrackingService,
          useValue: {
            getResourceTracking: jest.fn(),
            queryByFields: jest.fn(),
            createResourceTracking: jest.fn(),
            updateResourceTracking: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<PassengersService>(PassengersService);
    resourceService = module.get(ResourceService);
    resourceTrackingService = module.get(ResourceTrackingService);
  });

  // ─── getPassengerResources ─────────────────────────────────────────────────

  describe('getPassengerResources', () => {
    it('returns resources for a Silver-level passenger', async () => {
      resourceService.getResource.mockResolvedValue({ resources: [consumptionResource], pagination: emptyPagination });

      const result = await service.getPassengerResources(silverUser);

      expect(resourceService.getResource).toHaveBeenCalledWith(
        expect.objectContaining({ filters: expect.objectContaining({ codes: expect.any(Array) }) }),
      );
      expect(result).toBeDefined();
    });

    it('returns resources for a Gold-level passenger', async () => {
      resourceService.getResource.mockResolvedValue({ resources: [], pagination: emptyPagination });

      await service.getPassengerResources(goldUser);

      expect(resourceService.getResource).toHaveBeenCalled();
    });

    it('returns resources for a Platinum-level passenger', async () => {
      resourceService.getResource.mockResolvedValue({ resources: [], pagination: emptyPagination });

      await service.getPassengerResources(platinumUser);

      expect(resourceService.getResource).toHaveBeenCalled();
    });

    it('throws an error for an unrecognised passenger level', async () => {
      const unknownUser: any = { id: 99, passengerLevel: 'Cosmic' };

      await expect(service.getPassengerResources(unknownUser)).rejects.toThrow('Invalid passenger level');
    });

    it('requests page=1 with a large pageSize to return all accessible resources', async () => {
      resourceService.getResource.mockResolvedValue({ resources: [], pagination: emptyPagination });

      await service.getPassengerResources(silverUser);

      expect(resourceService.getResource).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, pageSize: 999 }),
      );
    });
  });

  // ─── getPassengerResourceTrackings ────────────────────────────────────────

  describe('getPassengerResourceTrackings', () => {
    it('delegates to resourceTrackingService with the correct user, resource, and status filters', async () => {
      const mockResult = { resourceTrackings: [], pagination: emptyPagination };
      resourceTrackingService.getResourceTracking.mockResolvedValue(mockResult);

      const result = await service.getPassengerResourceTrackings(
        silverUser,
        paxResource.id,
        ResourceTrackingStatus.InUse,
      );

      expect(resourceTrackingService.getResourceTracking).toHaveBeenCalledWith(
        expect.objectContaining({
          filters: {
            userId: silverUser.id,
            resourceId: paxResource.id,
            status: ResourceTrackingStatus.InUse,
          },
        }),
      );
      expect(result).toEqual(mockResult);
    });

    it('requests all records (pageSize=999) without further pagination', async () => {
      resourceTrackingService.getResourceTracking.mockResolvedValue({ resourceTrackings: [], pagination: emptyPagination });

      await service.getPassengerResourceTrackings(silverUser, 10, ResourceTrackingStatus.Consumed);

      expect(resourceTrackingService.getResourceTracking).toHaveBeenCalledWith(
        expect.objectContaining({ page: 1, pageSize: 999 }),
      );
    });
  });

  // ─── initiatePassengerResourceAccess ─────────────────────────────────────

  describe('initiatePassengerResourceAccess', () => {
    it('throws when the resource does not exist', async () => {
      resourceService.findOne.mockResolvedValue(null);

      await expect(
        service.initiatePassengerResourceAccess(silverUser, 999, {} as any),
      ).rejects.toThrow('Resource not found');
    });

    it('throws BadRequestException when a consumption resource has insufficient qty', async () => {
      resourceService.findOne.mockResolvedValue({ ...consumptionResource, currentQty: 0 });

      const actionDto: any = { qty: 1, resourceTrackingStatus: ResourceTrackingStatus.Consumed };

      await expect(
        service.initiatePassengerResourceAccess(silverUser, consumptionResource.id, actionDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('initiates access and returns success message for a consumption resource', async () => {
      resourceService.findOne.mockResolvedValue(consumptionResource);
      resourceService.updateResource.mockResolvedValue({} as any);
      resourceTrackingService.createResourceTracking.mockResolvedValue({} as any);

      const actionDto: any = { qty: 1, resourceTrackingStatus: ResourceTrackingStatus.Consumed };

      const result = await service.initiatePassengerResourceAccess(
        silverUser,
        consumptionResource.id,
        actionDto,
      );

      expect(result).toMatchObject({ message: 'Resource consumed' });
    });

    it('throws BadRequestException when a pax resource is already in use by this user', async () => {
      resourceService.findOne.mockResolvedValue(paxResource);
      resourceTrackingService.queryByFields.mockResolvedValue([{ id: 1 }] as any); // already in use

      const actionDto: any = { qty: 1, resourceTrackingStatus: ResourceTrackingStatus.InUse };

      await expect(
        service.initiatePassengerResourceAccess(silverUser, paxResource.id, actionDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('initiates pax resource access when user has no active usage', async () => {
      resourceService.findOne.mockResolvedValue(paxResource);
      resourceTrackingService.queryByFields.mockResolvedValue([]); // not currently in use
      resourceService.updateResource.mockResolvedValue({} as any);
      resourceTrackingService.createResourceTracking.mockResolvedValue({} as any);

      const actionDto: any = { qty: 1, resourceTrackingStatus: ResourceTrackingStatus.InUse };

      const result = await service.initiatePassengerResourceAccess(
        silverUser,
        paxResource.id,
        actionDto,
      );

      expect(result).toMatchObject({ message: 'Resource access initiated' });
    });

    it('throws BadRequestException when a pax resource has qty=0', async () => {
      resourceService.findOne.mockResolvedValue({ ...paxResource, currentQty: 0 });
      resourceTrackingService.queryByFields.mockResolvedValue([]);

      const actionDto: any = { qty: 1, resourceTrackingStatus: ResourceTrackingStatus.InUse };

      await expect(
        service.initiatePassengerResourceAccess(silverUser, paxResource.id, actionDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── updatePassengerResourceAccess ────────────────────────────────────────

  describe('updatePassengerResourceAccess', () => {
    it('throws when the resource does not exist', async () => {
      resourceService.findOne.mockResolvedValue(null);

      await expect(
        service.updatePassengerResourceAccess(silverUser, 999, {} as any),
      ).rejects.toThrow('Resource not found');
    });

    it('throws BadRequestException when the pax resource is not currently in use', async () => {
      resourceService.findOne.mockResolvedValue(paxResource);
      resourceTrackingService.queryByFields.mockResolvedValue([]); // no active tracking

      const actionDto: any = { qty: 1, resourceTrackingStatus: ResourceTrackingStatus.UsageCompleted };

      await expect(
        service.updatePassengerResourceAccess(silverUser, paxResource.id, actionDto),
      ).rejects.toThrow(BadRequestException);
    });

    it('completes usage and returns success when an active tracking record exists', async () => {
      resourceService.findOne.mockResolvedValue(paxResource);
      resourceTrackingService.queryByFields.mockResolvedValue([{ id: 5, status: ResourceTrackingStatus.InUse }] as any);
      resourceTrackingService.updateResourceTracking.mockResolvedValue({} as any);
      resourceService.updateResource.mockResolvedValue({} as any);

      const actionDto: any = { qty: 1, resourceTrackingStatus: ResourceTrackingStatus.UsageCompleted };

      const result = await service.updatePassengerResourceAccess(silverUser, paxResource.id, actionDto);

      expect(resourceTrackingService.updateResourceTracking).toHaveBeenCalledWith(
        5,
        expect.objectContaining({ status: ResourceTrackingStatus.UsageCompleted }),
      );
      expect(result).toMatchObject({ message: 'Resource access updated' });
    });

    it('increments resource qty by 1 on usage completion', async () => {
      resourceService.findOne.mockResolvedValue({ ...paxResource, currentQty: 4 });
      resourceTrackingService.queryByFields.mockResolvedValue([{ id: 5 }] as any);
      resourceTrackingService.updateResourceTracking.mockResolvedValue({} as any);
      resourceService.updateResource.mockResolvedValue({} as any);

      const actionDto: any = { qty: 1, resourceTrackingStatus: ResourceTrackingStatus.UsageCompleted };

      await service.updatePassengerResourceAccess(silverUser, paxResource.id, actionDto);

      expect(resourceService.updateResource).toHaveBeenCalledWith(
        paxResource.id,
        expect.objectContaining({ currentQty: 5 }), // 4 + 1
      );
    });
  });
});
