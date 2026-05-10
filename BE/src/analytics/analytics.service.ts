import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { PassengerLevel } from '@app/common/enums/passengerLevel.enum';
import { PassengerLevelSilver, PassengerLevelGold, PassengerLevelPlatinum } from '@app/common/data/passenger-level.data';
import { User } from '@app/users/user.entity';
import { ResourceTrackingStatus } from '@app/common/enums/resource.enum';
import { Resource } from '@app/resource/resource.entity';
import { ResourceTracking } from '@app/resource/resource-tracking/resource-tracking.entity';
import { GetAdminResourceSummaryQueryDto } from './get-admin-resource-summary-query.dto';

@Injectable()
export class AnalyticsService {

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(ResourceTracking)
    private readonly resourceTrackingRepository: Repository<ResourceTracking>,
    @InjectRepository(Resource)
    private readonly resourceRepository: Repository<Resource>,
  ) {}

  async getTotalUsersByPassengerLevel(): Promise<{
    passengerLevel: PassengerLevel;
    total: number;
  }[]> {
    const rows: { passengerLevel: PassengerLevel; total: string }[] =
      await this.userRepository
        .createQueryBuilder('user')
        .select('user.passengerLevel', 'passengerLevel')
        .addSelect('COUNT(user.id)', 'total')
        .groupBy('user.passengerLevel')
        .getRawMany();

    const countMap = new Map(rows.map((r) => [r.passengerLevel, Number(r.total)]));

    return Object.values(PassengerLevel).map((level) => ({
      passengerLevel: level,
      total: countMap.get(level) ?? 0,
    }));
  }

  async adminPassengerLevelSummary() {
    const totals = await this.getTotalUsersByPassengerLevel();
    const totalMap = new Map(totals.map((t) => [t.passengerLevel, t.total]));

    return [
      { passengerLevel: PassengerLevel.Silver, passengerLevelMetadata: PassengerLevelSilver, totalUsers: totalMap.get(PassengerLevel.Silver) ?? 0 },
      { passengerLevel: PassengerLevel.Gold, passengerLevelMetadata: PassengerLevelGold, totalUsers: totalMap.get(PassengerLevel.Gold) ?? 0 },
      { passengerLevel: PassengerLevel.Platinum, passengerLevelMetadata: PassengerLevelPlatinum, totalUsers: totalMap.get(PassengerLevel.Platinum) ?? 0 },
    ];
  }

  async adminResourceSummary(query: GetAdminResourceSummaryQueryDto) {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    const qb = this.resourceTrackingRepository
      .createQueryBuilder('rt')
      .select('DATE(rt.createdAt)', 'date')
      .addSelect('COUNT(*)', 'qty')
      .where('rt.createdAt >= :startDate', { startDate })
      .andWhere('rt.createdAt <= :endDate', { endDate })
      .andWhere('rt.status IN (:...statuses)', {
        statuses: [ResourceTrackingStatus.Consumed, ResourceTrackingStatus.UsageCompleted],
      })
      .groupBy('DATE(rt.createdAt)');

    if (query.code) {
      qb.leftJoin('rt.resource', 'resource').andWhere('resource.code = :code', { code: query.code });
    }

    const [rows, resource] = await Promise.all([
      qb.getRawMany<{ date: Date; qty: string }>(),
      query.code ? this.resourceRepository.findOne({ where: { code: query.code as any } }) : null,
    ]);

    const qtyMap = new Map(rows.map((r) => [new Date(r.date).toISOString().split('T')[0], Number(r.qty)]));

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      return { date: dateStr, qty: qtyMap.get(dateStr) ?? 0 };
    });

    return { resource, last7Days };
  }

  async userWellBeingSummary(user: User) {
    const addedResourceCodes = [];
    if (user.passengerLevel === PassengerLevel.Gold) {
      addedResourceCodes.push(...['private_cabins', 'adv_medical_bay'])
    } else if (user.passengerLevel === PassengerLevel.Platinum) {
      addedResourceCodes.push(...['private_cabins', 'adv_medical_bay','luxury_o2_pods', 'vip_rec_deck', ])
    }

    const resourceCodes = [
      'sleeping_pods',
      'medical_bay',
      'basic_hygiene_pods',
      'fitness_center',
      ...addedResourceCodes,
    ];
    console.log('resourceCodes:', resourceCodes);

    const [trackings, resources] = await Promise.all([
      Promise.all(
        resourceCodes.map((code) =>
          this.resourceTrackingRepository
            .createQueryBuilder('rt')
            .leftJoinAndSelect('rt.resource', 'resource')
            .leftJoin('rt.user', 'user')
            .where('user.id = :userId', { userId: user.id })
            .andWhere('rt.status = :status', { status: ResourceTrackingStatus.UsageCompleted })
            .andWhere('resource.code = :code', { code })
            .orderBy('rt.createdAt', 'DESC')
            .limit(1)
            .getOne(),
        ),
      ),
      this.resourceRepository.find({ where: { code: In(resourceCodes) as any } }),
    ]);

    const resourceMap = new Map(resources.map((r) => [r.code as string, r]));

    return trackings.map((tracking, i) => {
      const code = resourceCodes[i];

      if (!tracking) {
        const resource = resourceMap.get(code);
        return {
          resourceCode: code,
          resource: resource ? { id: resource.id, name: resource.name } : null,
          info: null,
        };
      }

      const totalSeconds = Math.floor(
        (tracking.updatedAt.getTime() - tracking.createdAt.getTime()) / 1000,
      );
      const hours = Math.floor(totalSeconds / 3600);
      const secs = totalSeconds % 3600;

      return {
        resourceCode: code,
        resource: {
          id: tracking.resource.id,
          name: tracking.resource.name,
        },
        info: {
          lastUsed: tracking.createdAt.toISOString().slice(0, 19),
          duration: `${hours} hours ${secs} secs`,
        },
      };
    });
  }

  async userO2NutritionSummary(user: User) {
    const resourceCodes = [
      'o2_refill_units',
      'food_stations',
    ];

    const now = new Date();
    console.log('now:', now);
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
    const todayEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));
    console.log('todayStart:', todayStart)
    console.log('todayEnd:', todayEnd)

    const last24Start = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const [todayRows, hourlyRows, resources] = await Promise.all([
      this.resourceTrackingRepository
        .createQueryBuilder('rt')
        .leftJoin('rt.resource', 'resource')
        .leftJoin('rt.user', 'user')
        .select('resource.code', 'code')
        .addSelect('resource.id', 'resourceId')
        .addSelect('resource.name', 'resourceName')
        .addSelect('COUNT(*)', 'numOfIntakesToday')
        .addSelect('MAX(rt.createdAt)', 'lastIntakeAt')
        .where('user.id = :userId', { userId: user.id })
        .andWhere('resource.code IN (:...codes)', { codes: resourceCodes })
        .andWhere('rt.status = :status', { status: ResourceTrackingStatus.Consumed })
        .andWhere('rt.createdAt >= :todayStart', { todayStart })
        .andWhere('rt.createdAt <= :todayEnd', { todayEnd })
        .groupBy('resource.code')
        .addGroupBy('resource.id')
        .addGroupBy('resource.name')
        .getRawMany<{ code: string; resourceId: number; resourceName: string; numOfIntakesToday: string; lastIntakeAt: Date | null }>(),

      this.resourceTrackingRepository
        .createQueryBuilder('rt')
        .leftJoin('rt.resource', 'resource')
        .leftJoin('rt.user', 'user')
        .select('resource.code', 'code')
        .addSelect("TO_CHAR(rt.createdAt, 'HH24:00')", 'hour')
        .addSelect('COUNT(*)', 'qty')
        .where('user.id = :userId', { userId: user.id })
        .andWhere('resource.code IN (:...codes)', { codes: resourceCodes })
        .andWhere('rt.status = :status', { status: ResourceTrackingStatus.Consumed })
        // .andWhere('rt.createdAt >= :last24Start', { last24Start })
        
        .andWhere('rt.createdAt >= :todayStart', { todayStart })
        .andWhere('rt.createdAt <= :todayEnd', { todayEnd })

        .groupBy('resource.code')
        .addGroupBy("TO_CHAR(rt.createdAt, 'HH24:00')")
        .orderBy("TO_CHAR(rt.createdAt, 'HH24:00')", 'DESC')
        .getRawMany<{ code: string; hour: string; qty: string }>(),

      this.resourceRepository.find({ where: { code: In(resourceCodes) as any } }),
    ]);

    const allHours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

    const hourlyCounts = new Map<string, number[]>();
    for (const row of hourlyRows) {
      if (!hourlyCounts.has(row.code)) hourlyCounts.set(row.code, Array(24).fill(0));
      const hourIndex = parseInt(row.hour.split(':')[0], 10);
      if (!isNaN(hourIndex) && hourIndex >= 0 && hourIndex < 24) {
        hourlyCounts.get(row.code)![hourIndex] += Number(row.qty);
      }
    }

    const todayMap = new Map(todayRows.map((r) => [r.code, r]));
    const resourceMap = new Map(resources.map((r) => [r.code as string, r]));

    return resourceCodes.map((code) => {
      const todayData = todayMap.get(code);
      const resource = resourceMap.get(code);
      const counts = hourlyCounts.get(code) ?? Array(24).fill(0);

      return {
        resourceCode: code,
        resource: resource ? { id: resource.id, name: resource.name } : null,
        info: {
          numOfIntakesToday: todayData ? Number(todayData.numOfIntakesToday) : 0,
          lastIntakeAt: todayData?.lastIntakeAt
            ? new Date(todayData.lastIntakeAt).toISOString().slice(0, 19)
            : null,
          last24hours: allHours.map((hour, i) => ({ time: hour, qty: counts[i] })),
        },
      };
    });
  }
}
