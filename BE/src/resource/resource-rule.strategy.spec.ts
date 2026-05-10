import { ResourceRuleStrategyFactory } from './resource-rule.strategy';
import { ResourceTrackingStatus, ResourceType } from '@app/common/enums/resource.enum';

/** Helpers ----------------------------------------------------------------- */

function makeResource(overrides: Record<string, any> = {}): any {
  return {
    id: 1,
    name: 'Food Stations',
    code: 'food_stations',
    type: ResourceType.Consumption,
    initialQty: 100,
    currentQty: 50,
    ...overrides,
  };
}

function makeUser(overrides: Record<string, any> = {}): any {
  return { id: 10, fullName: 'Test User', passengerLevel: 'Silver', ...overrides };
}

function makeActionDto(overrides: Record<string, any> = {}): any {
  return {
    qty: 1,
    eventType: 'initiate-access',
    resourceTrackingStatus: ResourceTrackingStatus.Consumed,
    ...overrides,
  };
}

function makeResourceService(overrides: Record<string, any> = {}): any {
  return {
    updateResource: jest.fn().mockResolvedValue({}),
    findOne: jest.fn(),
    ...overrides,
  };
}

function makeTrackingService(overrides: Record<string, any> = {}): any {
  return {
    createResourceTracking: jest.fn().mockResolvedValue({}),
    queryByFields: jest.fn().mockResolvedValue([]),
    updateResourceTracking: jest.fn().mockResolvedValue({}),
    ...overrides,
  };
}

/** ResourceRuleStrategyFactory --------------------------------------------- */

describe('ResourceRuleStrategyFactory', () => {
  describe('create', () => {
    it('creates a strategy for every registered resource code without throwing', () => {
      const registeredCodes = [
        'adv_medical_bay',
        'basic_hygiene_pods',
        'fitness_center',
        'food_stations',
        'luxury_o2_pods',
        'medical_bay',
        'o2_refill_units',
        'private_cabins',
        'sleeping_pods',
        'vip_rec_deck',
      ];

      registeredCodes.forEach((code) => {
        expect(() =>
          ResourceRuleStrategyFactory.create(
            code,
            makeResource({ code }),
            makeActionDto(),
            makeResourceService(),
            makeTrackingService(),
          ),
        ).not.toThrow();
      });
    });

    it('throws for an unregistered resource type', () => {
      expect(() =>
        ResourceRuleStrategyFactory.create(
          'unknown_resource',
          makeResource({ code: 'unknown_resource' }),
          makeActionDto(),
          makeResourceService(),
          makeTrackingService(),
        ),
      ).toThrow(/Unknown resource type/);
    });

    it('includes the unknown type name in the error message', () => {
      expect(() =>
        ResourceRuleStrategyFactory.create(
          'mystery_bay',
          makeResource({ code: 'mystery_bay' }),
          makeActionDto(),
          makeResourceService(),
          makeTrackingService(),
        ),
      ).toThrow(/mystery_bay/);
    });
  });
});

/** ConsumptionResourceRule (food_stations, o2_refill_units) ----------------- */

describe('ConsumptionResourceRule', () => {
  const createConsumptionRule = (resourceOverrides = {}, actionOverrides = {}) =>
    ResourceRuleStrategyFactory.create(
      'food_stations',
      makeResource({ code: 'food_stations', ...resourceOverrides }),
      makeActionDto({ resourceTrackingStatus: ResourceTrackingStatus.Consumed, ...actionOverrides }),
      makeResourceService(),
      makeTrackingService(),
    );

  describe('validate', () => {
    it('returns a success message when qty is sufficient', async () => {
      const rule = createConsumptionRule({ currentQty: 10 }, { qty: 1 });
      const result = await rule.validate();
      expect(result.message).toBeDefined();
      expect(result.error).toBeUndefined();
    });

    it('returns an error when current qty is less than requested qty', async () => {
      const rule = createConsumptionRule({ currentQty: 0 }, { qty: 1 });
      const result = await rule.validate();
      expect(result.error).toContain('insufficient resource quantity');
    });

    it('returns an error when exactly at the limit (qty equals currentQty edge — requesting more)', async () => {
      const rule = createConsumptionRule({ currentQty: 2 }, { qty: 3 });
      const result = await rule.validate();
      expect(result.error).toBeDefined();
    });

    it('passes validation when requesting exactly the available qty', async () => {
      const rule = createConsumptionRule({ currentQty: 5 }, { qty: 5 });
      const result = await rule.validate();
      expect(result.error).toBeUndefined();
    });
  });

  describe('initiateAccess', () => {
    it('deducts requested qty from the resource', async () => {
      const rs = makeResourceService();
      const ts = makeTrackingService();
      const rule = ResourceRuleStrategyFactory.create(
        'food_stations',
        makeResource({ code: 'food_stations', currentQty: 10 }),
        makeActionDto({ qty: 3, resourceTrackingStatus: ResourceTrackingStatus.Consumed }),
        rs,
        ts,
      );

      rule.initiateAccess(makeUser());

      expect(rs.updateResource).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ currentQty: 7 }),
      );
    });

    it('creates a resource tracking record for the user', async () => {
      const rs = makeResourceService();
      const ts = makeTrackingService();
      const user = makeUser();
      const rule = ResourceRuleStrategyFactory.create(
        'food_stations',
        makeResource({ code: 'food_stations', currentQty: 10 }),
        makeActionDto({ qty: 1, resourceTrackingStatus: ResourceTrackingStatus.Consumed }),
        rs,
        ts,
      );

      rule.initiateAccess(user);

      expect(ts.createResourceTracking).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: user.id,
          resourceId: 1,
          status: ResourceTrackingStatus.Consumed,
        }),
      );
    });

    it('returns a success message', () => {
      const rule = createConsumptionRule({ currentQty: 5 }, { qty: 1 });
      const result = rule.initiateAccess(makeUser());
      expect(result).toMatchObject({ message: 'Resource consumed' });
    });
  });
});

/** PaxResourceRule (sleeping_pods, medical_bay, etc.) ----------------------- */

describe('PaxResourceRule', () => {
  const createPaxRule = (
    resourceOverrides = {},
    actionOverrides = {},
    trackingService?: any,
    resourceService?: any,
  ) =>
    ResourceRuleStrategyFactory.create(
      'sleeping_pods',
      makeResource({ code: 'sleeping_pods', type: ResourceType.Pax, currentQty: 5, ...resourceOverrides }),
      makeActionDto({ resourceTrackingStatus: ResourceTrackingStatus.InUse, ...actionOverrides }),
      resourceService ?? makeResourceService(),
      trackingService ?? makeTrackingService(),
    );

  describe('validate', () => {
    it('passes when qty is sufficient and no active usage exists', async () => {
      const ts = makeTrackingService({ queryByFields: jest.fn().mockResolvedValue([]) });
      const rule = createPaxRule({ currentQty: 5 }, { qty: 1 }, ts);

      const result = await rule.validate(makeUser());

      expect(result.error).toBeUndefined();
      expect(result.message).toBeDefined();
    });

    it('returns insufficient qty error when currentQty is too low', async () => {
      const ts = makeTrackingService({ queryByFields: jest.fn().mockResolvedValue([]) });
      const rule = createPaxRule({ currentQty: 0 }, { qty: 1 }, ts);

      const result = await rule.validate(makeUser());

      expect(result.error).toContain('insufficient resource quantity');
    });

    it('returns in-use error when user already has this resource in use', async () => {
      const ts = makeTrackingService({ queryByFields: jest.fn().mockResolvedValue([{ id: 1 }]) });
      const rule = createPaxRule({ currentQty: 5 }, { qty: 1 }, ts);

      const result = await rule.validate(makeUser());

      expect(result.error).toContain('only one usage per pax at one time');
    });

    it('checks in-use status with the correct userId and resourceId', async () => {
      const queryByFields = jest.fn().mockResolvedValue([]);
      const ts = makeTrackingService({ queryByFields });
      const user = makeUser({ id: 42 });
      const rule = createPaxRule({ id: 7, currentQty: 5 }, { qty: 1 }, ts);

      await rule.validate(user);

      expect(queryByFields).toHaveBeenCalledWith({
        userId: 42,
        resourceId: 7,
        status: ResourceTrackingStatus.InUse,
      });
    });
  });

  describe('initiateAccess', () => {
    it('deducts qty from the resource on initiation', () => {
      const rs = makeResourceService();
      const ts = makeTrackingService();
      const rule = ResourceRuleStrategyFactory.create(
        'sleeping_pods',
        makeResource({ code: 'sleeping_pods', currentQty: 5 }),
        makeActionDto({ qty: 1, resourceTrackingStatus: ResourceTrackingStatus.InUse }),
        rs,
        ts,
      );

      rule.initiateAccess(makeUser());

      expect(rs.updateResource).toHaveBeenCalledWith(
        expect.any(Number),
        expect.objectContaining({ currentQty: 4 }),
      );
    });

    it('creates a tracking record with InUse status', () => {
      const rs = makeResourceService();
      const ts = makeTrackingService();
      const user = makeUser();
      const rule = ResourceRuleStrategyFactory.create(
        'sleeping_pods',
        makeResource({ code: 'sleeping_pods', currentQty: 5 }),
        makeActionDto({ qty: 1, resourceTrackingStatus: ResourceTrackingStatus.InUse }),
        rs,
        ts,
      );

      rule.initiateAccess(user);

      expect(ts.createResourceTracking).toHaveBeenCalledWith(
        expect.objectContaining({ status: ResourceTrackingStatus.InUse }),
      );
    });

    it('returns a success message on initiation', () => {
      const rule = createPaxRule({ currentQty: 5 }, { qty: 1 });
      const result = rule.initiateAccess(makeUser());
      expect(result).toMatchObject({ message: 'Resource access initiated' });
    });
  });

  describe('updateAccess', () => {
    it('returns an error when no active (InUse) tracking record is found', async () => {
      const ts = makeTrackingService({ queryByFields: jest.fn().mockResolvedValue([]) });
      const rule = createPaxRule({}, {}, ts);

      const result = await rule.updateAccess(makeUser());

      expect(result.error).toContain('currently not in use');
    });

    it('marks the active tracking record as UsageCompleted', async () => {
      const activeTracking = { id: 99 };
      const ts = makeTrackingService({ queryByFields: jest.fn().mockResolvedValue([activeTracking]) });
      const rule = createPaxRule({ currentQty: 4 }, {}, ts);

      await rule.updateAccess(makeUser());

      expect(ts.updateResourceTracking).toHaveBeenCalledWith(
        99,
        expect.objectContaining({ status: ResourceTrackingStatus.UsageCompleted }),
      );
    });

    it('increments the resource qty by 1 after usage completes', async () => {
      const rs = makeResourceService();
      const ts = makeTrackingService({ queryByFields: jest.fn().mockResolvedValue([{ id: 1 }]) });
      const resource = makeResource({ code: 'sleeping_pods', currentQty: 4 });
      const rule = ResourceRuleStrategyFactory.create(
        'sleeping_pods',
        resource,
        makeActionDto({ resourceTrackingStatus: ResourceTrackingStatus.UsageCompleted }),
        rs,
        ts,
      );

      await rule.updateAccess(makeUser());

      expect(rs.updateResource).toHaveBeenCalledWith(
        resource.id,
        expect.objectContaining({ currentQty: 5 }), // 4 + 1
      );
    });

    it('returns a success message after completing usage', async () => {
      const ts = makeTrackingService({ queryByFields: jest.fn().mockResolvedValue([{ id: 1 }]) });
      const rule = createPaxRule({ currentQty: 3 }, {}, ts);

      const result = await rule.updateAccess(makeUser());

      expect(result).toMatchObject({ message: 'Resource access updated' });
    });
  });
});
