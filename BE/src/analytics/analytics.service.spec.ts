import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AnalyticsService } from './analytics.service';
import { User } from '@app/users/user.entity';
import { Resource } from '@app/resource/resource.entity';
import { ResourceTracking } from '@app/resource/resource-tracking/resource-tracking.entity';
import { PassengerLevel } from '@app/common/enums/passengerLevel.enum';

const WELL_BEING_CODES = ['sleeping_pods', 'medical_bay', 'basic_hygiene_pods', 'fitness_center'];
const O2_NUTRITION_CODES = ['o2_refill_units', 'food_stations'];

/** Factory that returns a new chainable query-builder stub for each describe block. */
function makeQb() {
  const qb: any = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    addGroupBy: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    getRawMany: jest.fn(),
    getOne: jest.fn(),
  };
  return qb;
}

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let userRepo: any;
  let rtRepo: any;
  let resourceRepo: any;
  let qb: ReturnType<typeof makeQb>;

  const mockUser: Partial<User> = { id: 1, passengerLevel: PassengerLevel.Silver };

  beforeEach(async () => {
    qb = makeQb();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: getRepositoryToken(User),
          useValue: { createQueryBuilder: jest.fn().mockReturnValue(qb) },
        },
        {
          provide: getRepositoryToken(ResourceTracking),
          useValue: { createQueryBuilder: jest.fn().mockReturnValue(qb) },
        },
        {
          provide: getRepositoryToken(Resource),
          useValue: { find: jest.fn(), findOne: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    userRepo = module.get(getRepositoryToken(User));
    rtRepo = module.get(getRepositoryToken(ResourceTracking));
    resourceRepo = module.get(getRepositoryToken(Resource));
  });

  // ─── getTotalUsersByPassengerLevel ────────────────────────────────────────

  describe('getTotalUsersByPassengerLevel', () => {
    it('converts raw string totals to numbers', async () => {
      qb.getRawMany.mockResolvedValue([
        { passengerLevel: PassengerLevel.Silver, total: '5' },
        { passengerLevel: PassengerLevel.Gold, total: '3' },
      ]);

      const result = await service.getTotalUsersByPassengerLevel();

      const silver = result.find((r) => r.passengerLevel === PassengerLevel.Silver);
      expect(silver?.total).toBe(5);
      expect(typeof silver?.total).toBe('number');
    });

    it('returns 0 for a level with no users', async () => {
      qb.getRawMany.mockResolvedValue([
        { passengerLevel: PassengerLevel.Silver, total: '2' },
      ]);

      const result = await service.getTotalUsersByPassengerLevel();

      const platinum = result.find((r) => r.passengerLevel === PassengerLevel.Platinum);
      expect(platinum?.total).toBe(0);
    });

    it('returns an entry for every PassengerLevel enum value', async () => {
      qb.getRawMany.mockResolvedValue([]);

      const result = await service.getTotalUsersByPassengerLevel();

      const levels = result.map((r) => r.passengerLevel);
      expect(levels).toContain(PassengerLevel.Silver);
      expect(levels).toContain(PassengerLevel.Gold);
      expect(levels).toContain(PassengerLevel.Platinum);
    });

    it('returns zeros for all levels when the table is empty', async () => {
      qb.getRawMany.mockResolvedValue([]);

      const result = await service.getTotalUsersByPassengerLevel();

      result.forEach((r) => expect(r.total).toBe(0));
    });
  });

  // ─── adminPassengerLevelSummary ───────────────────────────────────────────

  describe('adminPassengerLevelSummary', () => {
    it('returns exactly 3 entries (one per level)', async () => {
      qb.getRawMany.mockResolvedValue([]);

      const result = await service.adminPassengerLevelSummary();

      expect(result).toHaveLength(3);
    });

    it('attaches passengerLevelMetadata to each entry', async () => {
      qb.getRawMany.mockResolvedValue([]);

      const result = await service.adminPassengerLevelSummary();

      result.forEach((entry) => expect(entry.passengerLevelMetadata).toBeDefined());
    });

    it('correctly maps totals from the raw query to summary entries', async () => {
      qb.getRawMany.mockResolvedValue([
        { passengerLevel: PassengerLevel.Silver, total: '10' },
        { passengerLevel: PassengerLevel.Gold, total: '4' },
        { passengerLevel: PassengerLevel.Platinum, total: '2' },
      ]);

      const result = await service.adminPassengerLevelSummary();

      expect(result.find((r) => r.passengerLevel === PassengerLevel.Silver)?.totalUsers).toBe(10);
      expect(result.find((r) => r.passengerLevel === PassengerLevel.Gold)?.totalUsers).toBe(4);
      expect(result.find((r) => r.passengerLevel === PassengerLevel.Platinum)?.totalUsers).toBe(2);
    });

    it('defaults totalUsers to 0 for levels absent from DB results', async () => {
      qb.getRawMany.mockResolvedValue([{ passengerLevel: PassengerLevel.Gold, total: '1' }]);

      const result = await service.adminPassengerLevelSummary();

      expect(result.find((r) => r.passengerLevel === PassengerLevel.Silver)?.totalUsers).toBe(0);
      expect(result.find((r) => r.passengerLevel === PassengerLevel.Platinum)?.totalUsers).toBe(0);
    });
  });

  // ─── adminResourceSummary ─────────────────────────────────────────────────

  describe('adminResourceSummary', () => {
    it('always returns exactly 7 date entries', async () => {
      qb.getRawMany.mockResolvedValue([]);
      resourceRepo.findOne.mockResolvedValue(null);

      const result = await service.adminResourceSummary({ code: undefined } as any);

      expect(result.last7Days).toHaveLength(7);
    });

    it('fills missing days with qty=0', async () => {
      qb.getRawMany.mockResolvedValue([]);
      resourceRepo.findOne.mockResolvedValue(null);

      const result = await service.adminResourceSummary({ code: undefined } as any);

      result.last7Days.forEach((day) => expect(day.qty).toBe(0));
    });

    it('maps DB row quantities to the correct date slot', async () => {
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      qb.getRawMany.mockResolvedValue([{ date: new Date(dateStr), qty: '7' }]);
      resourceRepo.findOne.mockResolvedValue(null);

      const result = await service.adminResourceSummary({ code: undefined } as any);

      const todayEntry = result.last7Days.find((d) => d.date === dateStr);
      expect(todayEntry?.qty).toBe(7);
    });

    it('sets resource=null when no code filter is provided', async () => {
      qb.getRawMany.mockResolvedValue([]);
      resourceRepo.findOne.mockResolvedValue(null);

      const result = await service.adminResourceSummary({ code: undefined } as any);

      expect(result.resource).toBeNull();
    });

    it('resolves resource entity when a code filter is given', async () => {
      const mockResource = { id: 1, name: 'Food Stations', code: 'food_stations' };
      qb.getRawMany.mockResolvedValue([]);
      resourceRepo.findOne.mockResolvedValue(mockResource);

      const result = await service.adminResourceSummary({ code: 'food_stations' } as any);

      expect(result.resource).toEqual(mockResource);
    });
  });

  // ─── userWellBeingSummary ─────────────────────────────────────────────────

  describe('userWellBeingSummary', () => {
    it('covers all 4 well-being resource codes in the response', async () => {
      qb.getOne.mockResolvedValue(null);
      resourceRepo.find.mockResolvedValue([]);

      const result = await service.userWellBeingSummary(mockUser as User);

      const codes = result.map((r) => r.resourceCode);
      WELL_BEING_CODES.forEach((code) => expect(codes).toContain(code));
    });

    it('returns info=null for resources with no usage history', async () => {
      qb.getOne.mockResolvedValue(null);
      resourceRepo.find.mockResolvedValue(
        WELL_BEING_CODES.map((code, i) => ({ id: i + 1, code, name: code })),
      );

      const result = await service.userWellBeingSummary(mockUser as User);

      result.forEach((r) => expect(r.info).toBeNull());
    });

    it('returns resource metadata even when no tracking record exists', async () => {
      qb.getOne.mockResolvedValue(null);
      resourceRepo.find.mockResolvedValue([{ id: 1, code: 'sleeping_pods', name: 'Sleeping Pods' }]);

      const result = await service.userWellBeingSummary(mockUser as User);

      const pods = result.find((r) => r.resourceCode === 'sleeping_pods');
      expect(pods?.resource).toEqual({ id: 1, name: 'Sleeping Pods' });
    });

    it('computes duration and lastUsed when a tracking record exists', async () => {
      const createdAt = new Date('2024-01-01T08:00:00Z');
      const updatedAt = new Date('2024-01-01T10:30:00Z'); // 2 hrs 30 min later
      const mockTracking = {
        createdAt,
        updatedAt,
        resource: { id: 1, name: 'Sleeping Pods' },
      };
      qb.getOne.mockResolvedValue(mockTracking);
      resourceRepo.find.mockResolvedValue([]);

      const result = await service.userWellBeingSummary(mockUser as User);

      const pods = result.find((r) => r.resourceCode === 'sleeping_pods');
      expect(pods?.info?.lastUsed).toBe('2024-01-01T08:00:00');
      expect(pods?.info?.duration).toContain('hours');
      expect(pods?.info?.duration).toContain('secs');
    });

    it('returns resource=null when the resource is not in the resource table', async () => {
      qb.getOne.mockResolvedValue(null);
      resourceRepo.find.mockResolvedValue([]); // no resources found

      const result = await service.userWellBeingSummary(mockUser as User);

      result.forEach((r) => expect(r.resource).toBeNull());
    });
  });

  // ─── userO2NutritionSummary ───────────────────────────────────────────────

  describe('userO2NutritionSummary', () => {
    it('covers both O2 and food_stations resource codes', async () => {
      qb.getRawMany.mockResolvedValue([]);
      resourceRepo.find.mockResolvedValue([]);

      const result = await service.userO2NutritionSummary(mockUser as User);

      const codes = result.map((r) => r.resourceCode);
      O2_NUTRITION_CODES.forEach((code) => expect(codes).toContain(code));
    });

    it('always returns a 24-element hourly breakdown', async () => {
      qb.getRawMany.mockResolvedValue([]);
      resourceRepo.find.mockResolvedValue([]);

      const result = await service.userO2NutritionSummary(mockUser as User);

      result.forEach((r) => expect(r.info.last24hours).toHaveLength(24));
    });

    it('returns numOfIntakesToday=0 and lastIntakeAt=null when no data for today', async () => {
      qb.getRawMany.mockResolvedValue([]);
      resourceRepo.find.mockResolvedValue([]);

      const result = await service.userO2NutritionSummary(mockUser as User);

      result.forEach((r) => {
        expect(r.info.numOfIntakesToday).toBe(0);
        expect(r.info.lastIntakeAt).toBeNull();
      });
    });

    it('maps today row counts to the correct resource entry', async () => {
      const todayRows = [
        { code: 'o2_refill_units', resourceId: 1, resourceName: 'O2 Units', numOfIntakesToday: '3', lastIntakeAt: new Date() },
      ];
      // First getRawMany = todayRows, second = hourlyRows
      qb.getRawMany.mockResolvedValueOnce(todayRows).mockResolvedValueOnce([]);
      resourceRepo.find.mockResolvedValue([{ id: 1, code: 'o2_refill_units', name: 'O2 Units' }]);

      const result = await service.userO2NutritionSummary(mockUser as User);

      const o2 = result.find((r) => r.resourceCode === 'o2_refill_units');
      expect(o2?.info.numOfIntakesToday).toBe(3);
    });

    it('distributes hourly row quantities into the correct hour slot', async () => {
      const hourlyRows = [
        { code: 'o2_refill_units', hour: '08:00', qty: '4' },
        { code: 'food_stations', hour: '13:00', qty: '2' },
      ];
      qb.getRawMany.mockResolvedValueOnce([]).mockResolvedValueOnce(hourlyRows);
      resourceRepo.find.mockResolvedValue([]);

      const result = await service.userO2NutritionSummary(mockUser as User);

      const o2 = result.find((r) => r.resourceCode === 'o2_refill_units');
      expect(o2?.info.last24hours[8].qty).toBe(4);

      const food = result.find((r) => r.resourceCode === 'food_stations');
      expect(food?.info.last24hours[13].qty).toBe(2);
    });

    it('assigns correct time labels to each hourly slot (00:00 to 23:00)', async () => {
      qb.getRawMany.mockResolvedValue([]);
      resourceRepo.find.mockResolvedValue([]);

      const result = await service.userO2NutritionSummary(mockUser as User);

      const hours = result[0].info.last24hours.map((h: any) => h.time);
      expect(hours[0]).toBe('00:00');
      expect(hours[23]).toBe('23:00');
    });
  });
});
