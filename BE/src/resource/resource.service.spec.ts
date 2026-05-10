import { Test, TestingModule } from '@nestjs/testing';
import { InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ResourceService } from './resource.service';
import { Resource } from './resource.entity';
import { ResourceType } from '@app/common/enums/resource.enum';

const mockResource: Partial<Resource> = {
  id: 1,
  name: 'Food Stations',
  code: 'food_stations' as any,
  type: ResourceType.Consumption,
  initialQty: 100,
  currentQty: 80,
};

const mockQb = {
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn(),
};

describe('ResourceService', () => {
  let service: ResourceService;
  let repo: any;

  beforeEach(async () => {
    Object.values(mockQb).forEach((fn) => typeof fn === 'function' && (fn as jest.Mock).mockReset?.());
    mockQb.andWhere.mockReturnThis();
    mockQb.orderBy.mockReturnThis();
    mockQb.skip.mockReturnThis();
    mockQb.take.mockReturnThis();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResourceService,
        {
          provide: getRepositoryToken(Resource),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            createQueryBuilder: jest.fn().mockReturnValue(mockQb),
          },
        },
      ],
    }).compile();

    service = module.get<ResourceService>(ResourceService);
    repo = module.get(getRepositoryToken(Resource));
  });

  // ─── findAll ──────────────────────────────────────────────────────────────

  describe('findAll', () => {
    it('returns all resources', async () => {
      repo.find.mockResolvedValue([mockResource]);
      expect(await service.findAll()).toEqual([mockResource]);
    });

    it('returns empty array when no resources exist', async () => {
      repo.find.mockResolvedValue([]);
      expect(await service.findAll()).toEqual([]);
    });
  });

  // ─── findOne ──────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('returns the resource when found', async () => {
      repo.findOne.mockResolvedValue(mockResource);
      expect(await service.findOne(1)).toEqual(mockResource);
    });

    it('returns null when the resource does not exist', async () => {
      repo.findOne.mockResolvedValue(null);
      expect(await service.findOne(999)).toBeNull();
    });
  });

  // ─── getResource ──────────────────────────────────────────────────────────

  describe('getResource', () => {
    it('returns paginated resources with correct metadata', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[mockResource], 1]);

      const result = await service.getResource({ page: 1, pageSize: 10 } as any);

      expect(result.resources).toEqual([mockResource]);
      expect(result.pagination).toEqual({
        page: 1,
        pageSize: 10,
        totalCount: 1,
        totalPages: 1,
      });
    });

    it('computes totalPages as the ceiling of totalCount / pageSize', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[mockResource], 21]);

      const result = await service.getResource({ page: 1, pageSize: 10 } as any);

      expect(result.pagination.totalPages).toBe(3);
    });

    it('applies name ILIKE filter', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResource({ page: 1, pageSize: 10, filters: { name: 'Food' } } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith('resource.name ILIKE :name', { name: '%Food%' });
    });

    it('applies multi-code IN filter when codes array is provided', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResource({
        page: 1,
        pageSize: 10,
        filters: { codes: ['food_stations', 'sleeping_pods'] },
      } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith('resource.code IN (:...codes)', {
        codes: ['food_stations', 'sleeping_pods'],
      });
    });

    it('applies single code equality filter when codes array is absent', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResource({ page: 1, pageSize: 10, filters: { code: 'food_stations' } } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith('resource.code = :code', { code: 'food_stations' });
    });

    it('applies resource type filter', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResource({ page: 1, pageSize: 10, filters: { type: ResourceType.Pax } } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith('resource.type = :type', { type: ResourceType.Pax });
    });

    it('falls back to "id" sort when sortBy is not in the allowlist', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResource({ page: 1, pageSize: 10, sortBy: 'dangerous_field', sortOrder: 'ASC' } as any);

      expect(mockQb.orderBy).toHaveBeenCalledWith('resource.id', 'ASC');
    });

    it('uses DESC sort when explicitly requested', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResource({ page: 1, pageSize: 10, sortBy: 'name', sortOrder: 'DESC' } as any);

      expect(mockQb.orderBy).toHaveBeenCalledWith('resource.name', 'DESC');
    });

    it('skips the correct number of records for page 2', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getResource({ page: 2, pageSize: 5 } as any);

      expect(mockQb.skip).toHaveBeenCalledWith(5);
      expect(mockQb.take).toHaveBeenCalledWith(5);
    });
  });

  // ─── createResource ───────────────────────────────────────────────────────

  describe('createResource', () => {
    it('saves and returns the new resource', async () => {
      repo.save.mockResolvedValue(mockResource);

      const result = await service.createResource({ name: 'Food Stations' } as any);

      expect(repo.save).toHaveBeenCalledWith({ name: 'Food Stations' });
      expect(result).toEqual(mockResource);
    });
  });

  // ─── updateResource ───────────────────────────────────────────────────────

  describe('updateResource', () => {
    it('throws NotFoundException when the resource does not exist', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(service.updateResource(999, { currentQty: 50 } as any)).rejects.toThrow(NotFoundException);
    });

    it('updates and returns the refreshed resource', async () => {
      const updated = { ...mockResource, currentQty: 90 };
      repo.findOne.mockResolvedValueOnce(mockResource).mockResolvedValueOnce(updated);
      repo.update.mockResolvedValue(undefined);

      const result = await service.updateResource(1, { currentQty: 90 } as any);

      expect(repo.update).toHaveBeenCalledWith(1, { currentQty: 90 });
      expect(result.currentQty).toBe(90);
    });

    it('throws InternalServerErrorException when the repository update fails', async () => {
      repo.findOne.mockResolvedValue(mockResource);
      repo.update.mockRejectedValue(new Error('DB error'));

      await expect(service.updateResource(1, { currentQty: 90 } as any))
        .rejects.toThrow(InternalServerErrorException);
    });
  });
});
