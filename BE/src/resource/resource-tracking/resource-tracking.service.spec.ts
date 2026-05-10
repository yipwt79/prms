import { Test, TestingModule } from '@nestjs/testing';
import { InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ResourceTrackingService } from './resource-tracking.service';
import { ResourceTracking } from './resource-tracking.entity';
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum';

const mockTracking: Partial<ResourceTracking> = {
  id: 1,
  status: ResourceTrackingStatus.InUse,
  user: { id: 10 } as any,
  resource: { id: 20 } as any,
  createdAt: new Date('2024-01-01T10:00:00Z'),
  updatedAt: new Date('2024-01-01T11:00:00Z'),
};

const mockQb = {
  leftJoin: jest.fn().mockReturnThis(),
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  addSelect: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn(),
};

describe('ResourceTrackingService', () => {
  let service: ResourceTrackingService;
  let repo: any;

  beforeEach(async () => {
    Object.values(mockQb).forEach((fn) => typeof fn === 'function' && (fn as jest.Mock).mockReset?.());
    mockQb.leftJoin.mockReturnThis();
    mockQb.leftJoinAndSelect.mockReturnThis();
    mockQb.addSelect.mockReturnThis();
    mockQb.andWhere.mockReturnThis();
    mockQb.orderBy.mockReturnThis();
    mockQb.skip.mockReturnThis();
    mockQb.take.mockReturnThis();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResourceTrackingService,
        {
          provide: getRepositoryToken(ResourceTracking),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            createQueryBuilder: jest.fn().mockReturnValue(mockQb),
          },
        },
      ],
    }).compile();

    service = module.get<ResourceTrackingService>(ResourceTrackingService);
    repo = module.get(getRepositoryToken(ResourceTracking));
  });

  // ─── findAll ──────────────────────────────────────────────────────────────

  describe('findAll', () => {
    it('returns all tracking records', async () => {
      repo.find.mockResolvedValue([mockTracking]);
      expect(await service.findAll()).toEqual([mockTracking]);
    });

    it('returns empty array when no records exist', async () => {
      repo.find.mockResolvedValue([]);
      expect(await service.findAll()).toEqual([]);
    });
  });

  // ─── findOne ──────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('returns the record when found', async () => {
      repo.findOne.mockResolvedValue(mockTracking);
      expect(await service.findOne(1)).toEqual(mockTracking);
    });

    it('returns null when the record does not exist', async () => {
      repo.findOne.mockResolvedValue(null);
      expect(await service.findOne(999)).toBeNull();
    });
  });

  // ─── createResourceTracking ───────────────────────────────────────────────

  describe('createResourceTracking', () => {
    it('creates and saves a tracking record with user/resource relations', async () => {
      const built = { status: ResourceTrackingStatus.InUse, user: { id: 10 }, resource: { id: 20 } };
      repo.create.mockReturnValue(built);
      repo.save.mockResolvedValue({ ...built, id: 1 });

      const result = await service.createResourceTracking({
        userId: 10,
        resourceId: 20,
        status: ResourceTrackingStatus.InUse,
      });

      expect(repo.create).toHaveBeenCalledWith({
        status: ResourceTrackingStatus.InUse,
        user: { id: 10 },
        resource: { id: 20 },
      });
      expect(repo.save).toHaveBeenCalledWith(built);
      expect(result).toMatchObject({ status: ResourceTrackingStatus.InUse });
    });

    it('supports Consumed status for consumption resources', async () => {
      const built = { status: ResourceTrackingStatus.Consumed, user: { id: 1 }, resource: { id: 5 } };
      repo.create.mockReturnValue(built);
      repo.save.mockResolvedValue({ ...built, id: 2 });

      await service.createResourceTracking({
        userId: 1,
        resourceId: 5,
        status: ResourceTrackingStatus.Consumed,
      });

      expect(repo.create).toHaveBeenCalledWith(expect.objectContaining({ status: ResourceTrackingStatus.Consumed }));
    });
  });

  // ─── queryByFields ────────────────────────────────────────────────────────

  describe('queryByFields', () => {
    it('queries by userId filter', async () => {
      repo.find.mockResolvedValue([mockTracking]);

      const result = await service.queryByFields({ userId: 10 });

      expect(repo.find).toHaveBeenCalledWith({
        where: { user: { id: 10 } },
      });
      expect(result).toEqual([mockTracking]);
    });

    it('queries by resourceId filter', async () => {
      repo.find.mockResolvedValue([]);

      await service.queryByFields({ resourceId: 20 });

      expect(repo.find).toHaveBeenCalledWith({
        where: { resource: { id: 20 } },
      });
    });

    it('queries by status filter', async () => {
      repo.find.mockResolvedValue([]);

      await service.queryByFields({ status: ResourceTrackingStatus.InUse });

      expect(repo.find).toHaveBeenCalledWith({
        where: { status: ResourceTrackingStatus.InUse },
      });
    });

    it('combines multiple filters in a single where clause', async () => {
      repo.find.mockResolvedValue([mockTracking]);

      await service.queryByFields({
        userId: 10,
        resourceId: 20,
        status: ResourceTrackingStatus.InUse,
      });

      expect(repo.find).toHaveBeenCalledWith({
        where: {
          user: { id: 10 },
          resource: { id: 20 },
          status: ResourceTrackingStatus.InUse,
        },
      });
    });

    it('returns empty array when no records match', async () => {
      repo.find.mockResolvedValue([]);
      expect(await service.queryByFields({ userId: 999 })).toEqual([]);
    });
  });

  // ─── getResourceTracking ──────────────────────────────────────────────────

  describe('getResourceTracking', () => {
    it('returns paginated results with correct metadata', async () => {
      const rows = [
        {
          ...mockTracking,
          user: { id: 10, accountUuid: 'uuid', fullName: 'User', username: 'u', email: 'e@e.com', isActive: true, roles: [], passengerLevel: 'Silver' },
          resource: { id: 20 },
        },
      ];
      mockQb.getManyAndCount.mockResolvedValue([rows, 1]);

      const result = await service.getResourceTracking({ page: 1, pageSize: 10 } as any);

      expect(result.resourceTrackings).toHaveLength(1);
      expect(result.pagination.totalCount).toBe(1);
      expect(result.pagination.totalPages).toBe(1);
    });

    it('annotates each row with flat userId and resourceId fields', async () => {
      const rows = [{ ...mockTracking, user: { id: 10 }, resource: { id: 20 } }];
      mockQb.getManyAndCount.mockResolvedValue([rows, 1]);

      const result = await service.getResourceTracking({ page: 1, pageSize: 10 } as any);

      expect(result.resourceTrackings[0].userId).toBe(10);
      expect(result.resourceTrackings[0].resourceId).toBe(20);
    });

    it('sets userId and resourceId to null when relations are absent', async () => {
      const rows = [{ ...mockTracking, user: null, resource: null }];
      mockQb.getManyAndCount.mockResolvedValue([rows, 1]);

      const result = await service.getResourceTracking({ page: 1, pageSize: 10 } as any);

      expect(result.resourceTrackings[0].userId).toBeNull();
      expect(result.resourceTrackings[0].resourceId).toBeNull();
    });

    it('applies userId filter', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResourceTracking({ page: 1, pageSize: 10, filters: { userId: 5 } } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith('user.id = :userId', { userId: 5 });
    });

    it('applies resourceId filter', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResourceTracking({ page: 1, pageSize: 10, filters: { resourceId: 7 } } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith('resource.id = :resourceId', { resourceId: 7 });
    });

    it('applies status filter', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResourceTracking({
        page: 1,
        pageSize: 10,
        filters: { status: ResourceTrackingStatus.UsageCompleted },
      } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith(
        'resourceTracking.status = :status',
        { status: ResourceTrackingStatus.UsageCompleted },
      );
    });

    it('falls back to "id" when sortBy is not in the allowlist', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResourceTracking({ page: 1, pageSize: 10, sortBy: 'injection', sortOrder: 'ASC' } as any);

      expect(mockQb.orderBy).toHaveBeenCalledWith('resourceTracking.id', 'ASC');
    });
  });

  // ─── updateResourceTracking ───────────────────────────────────────────────

  describe('updateResourceTracking', () => {
    it('throws NotFoundException when the record does not exist', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(
        service.updateResourceTracking(999, { status: ResourceTrackingStatus.UsageCompleted }),
      ).rejects.toThrow(NotFoundException);
    });

    it('updates and returns the refreshed record', async () => {
      const updated = { ...mockTracking, status: ResourceTrackingStatus.UsageCompleted };
      repo.findOne.mockResolvedValueOnce(mockTracking).mockResolvedValueOnce(updated);
      repo.update.mockResolvedValue(undefined);

      const result = await service.updateResourceTracking(1, {
        status: ResourceTrackingStatus.UsageCompleted,
      });

      expect(repo.update).toHaveBeenCalledWith(1, { status: ResourceTrackingStatus.UsageCompleted });
      expect(result.status).toBe(ResourceTrackingStatus.UsageCompleted);
    });

    it('throws InternalServerErrorException when the repository update fails', async () => {
      repo.findOne.mockResolvedValue(mockTracking);
      repo.update.mockRejectedValue(new Error('DB error'));

      await expect(
        service.updateResourceTracking(1, { status: ResourceTrackingStatus.UsageCompleted }),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });
});
