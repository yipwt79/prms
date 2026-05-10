import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getDataSourceToken, getRepositoryToken } from '@nestjs/typeorm';
import { AdminsService } from './admins.service';
import { User } from '../user.entity';
import { Role } from '@app/common/enums/role.enum';

const makeUser = (overrides: Partial<User> = {}): User =>
  ({
    id: 1,
    accountUuid: 'uuid-1',
    fullName: 'Admin User',
    username: 'admin',
    email: 'admin@test.com',
    password: 'hash',
    isActive: true,
    refreshToken: null,
    roles: [Role.User, Role.Admin],
    passengerLevel: 'Silver' as any,
    resourceTrackings: [],
    ...overrides,
  } as User);

const mockQb = {
  where: jest.fn().mockReturnThis(),
  getMany: jest.fn(),
  update: jest.fn().mockReturnThis(),
  set: jest.fn().mockReturnThis(),
  whereInIds: jest.fn().mockReturnThis(),
  execute: jest.fn(),
};

describe('AdminsService', () => {
  let service: AdminsService;
  let repo: any;

  beforeEach(async () => {
    Object.values(mockQb).forEach((fn) => typeof fn === 'function' && (fn as jest.Mock).mockReset?.());
    mockQb.where.mockReturnThis();
    mockQb.update.mockReturnThis();
    mockQb.set.mockReturnThis();
    mockQb.whereInIds.mockReturnThis();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminsService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        {
          provide: getRepositoryToken(User),
          useValue: {
            createQueryBuilder: jest.fn().mockReturnValue(mockQb),
          },
        },
        { provide: getDataSourceToken('default'), useValue: {} },
      ],
    }).compile();

    service = module.get<AdminsService>(AdminsService);
    repo = module.get(getRepositoryToken(User));
  });

  // ─── findExistingAdmins ────────────────────────────────────────────────────

  describe('findExistingAdmins', () => {
    it('returns the list of users that have the Admin role', async () => {
      const admin = makeUser();
      mockQb.getMany.mockResolvedValue([admin]);

      const result = await service.findExistingAdmins();

      expect(result).toEqual([admin]);
      expect(mockQb.where).toHaveBeenCalledWith(':role = ANY(user.roles)', { role: Role.Admin });
    });

    it('returns empty array when no admins exist', async () => {
      mockQb.getMany.mockResolvedValue([]);
      expect(await service.findExistingAdmins()).toEqual([]);
    });
  });

  // ─── createAdminUsers ─────────────────────────────────────────────────────

  describe('createAdminUsers', () => {
    it('grants admin role and returns success message when limits are not exceeded', async () => {
      mockQb.getMany.mockResolvedValue([]); // 0 existing admins
      mockQb.execute.mockResolvedValue(undefined);

      const result = await service.createAdminUsers([2, 3]);

      expect(mockQb.execute).toHaveBeenCalled();
      expect(result).toEqual({ message: 'Admin users added' });
    });

    it('throws BadRequestException when adding would exceed 3 total admins', async () => {
      const existingAdmins = [makeUser({ id: 10 }), makeUser({ id: 11 }), makeUser({ id: 12 })];
      mockQb.getMany.mockResolvedValue(existingAdmins); // already 3

      await expect(service.createAdminUsers([4])).rejects.toThrow(BadRequestException);
    });

    it('allows adding exactly 3 total admins (boundary: 2 existing + 1 new)', async () => {
      const existingAdmins = [makeUser({ id: 10 }), makeUser({ id: 11 })];
      mockQb.getMany.mockResolvedValue(existingAdmins);
      mockQb.execute.mockResolvedValue(undefined);

      const result = await service.createAdminUsers([5]);

      expect(result).toEqual({ message: 'Admin users added' });
    });

    it('throws BadRequestException when a user is already an admin', async () => {
      const existingAdmin = makeUser({ id: 5, fullName: 'Existing Admin' });
      mockQb.getMany.mockResolvedValue([existingAdmin]);

      await expect(service.createAdminUsers([5])).rejects.toThrow(BadRequestException);
    });

    it('includes the conflicting admin\'s name in the error message', async () => {
      const existingAdmin = makeUser({ id: 5, fullName: 'Jane Admin' });
      mockQb.getMany.mockResolvedValue([existingAdmin]);

      await expect(service.createAdminUsers([5])).rejects.toThrow(/Jane Admin/);
    });
  });

  // ─── updateAdminUsers ─────────────────────────────────────────────────────

  describe('updateAdminUsers', () => {
    const currentUser = makeUser({ id: 1, fullName: 'Current Admin' });

    it('removes admin role from the specified users and returns success message', async () => {
      mockQb.execute.mockResolvedValue(undefined);

      const result = await service.updateAdminUsers(currentUser, [2, 3]);

      expect(mockQb.set).toHaveBeenCalledWith({ roles: [Role.User] });
      expect(mockQb.whereInIds).toHaveBeenCalledWith([2, 3]);
      expect(result).toEqual({ message: 'Admin user removed' });
    });

    it('throws BadRequestException when the current user is in the removal list', async () => {
      await expect(service.updateAdminUsers(currentUser, [1, 2])).rejects.toThrow(BadRequestException);
    });

    it('does not execute the update when the current user is the only target', async () => {
      await expect(service.updateAdminUsers(currentUser, [1])).rejects.toThrow(BadRequestException);
      expect(mockQb.execute).not.toHaveBeenCalled();
    });
  });
});
