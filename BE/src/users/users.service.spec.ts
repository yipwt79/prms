import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getDataSourceToken, getRepositoryToken } from '@nestjs/typeorm';
jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
  genSalt: jest.fn(),
}));
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';
import { User } from './user.entity';

const mockUser: User = {
  id: 1,
  accountUuid: 'uuid-abc',
  fullName: 'Test User',
  username: 'testuser',
  email: 'test@test.com',
  password: 'hashedPassword',
  isActive: true,
  refreshToken: null,
  roles: ['User'] as any,
  passengerLevel: 'Silver' as any,
  resourceTrackings: [],
};

// Shared chainable query-builder mock — reset between tests
const mockQb = {
  andWhere: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn(),
  getOne: jest.fn(),
};

describe('UsersService', () => {
  let service: UsersService;
  let repo: any;

  beforeEach(async () => {
    // Reset all mock call history and return values
    Object.values(mockQb).forEach((fn) => typeof fn === 'function' && (fn as jest.Mock).mockReset?.());
    // Re-apply chainable returns after reset
    mockQb.andWhere.mockReturnThis();
    mockQb.where.mockReturnThis();
    mockQb.orderBy.mockReturnThis();
    mockQb.skip.mockReturnThis();
    mockQb.take.mockReturnThis();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: ConfigService, useValue: { get: jest.fn() } },
        {
          provide: getRepositoryToken(User),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            findOneBy: jest.fn(),
            save: jest.fn(),
            update: jest.fn(),
            createQueryBuilder: jest.fn().mockReturnValue(mockQb),
          },
        },
        { provide: getDataSourceToken('default'), useValue: {} },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repo = module.get(getRepositoryToken(User));
  });

  // ─── findAll ──────────────────────────────────────────────────────────────

  describe('findAll', () => {
    it('returns every user from the repository', async () => {
      repo.find.mockResolvedValue([mockUser]);
      expect(await service.findAll()).toEqual([mockUser]);
    });

    it('returns empty array when no users exist', async () => {
      repo.find.mockResolvedValue([]);
      expect(await service.findAll()).toEqual([]);
    });
  });

  // ─── getUsers ─────────────────────────────────────────────────────────────

  describe('getUsers', () => {
    it('returns paginated users with correct pagination metadata', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[mockUser], 1]);

      const result = await service.getUsers({ page: 1, pageSize: 10 } as any);

      expect(result.users).toEqual([mockUser]);
      expect(result.pagination).toEqual({
        page: 1,
        pageSize: 10,
        totalCount: 1,
        totalPages: 1,
      });
    });

    it('computes totalPages correctly (ceiling division)', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[mockUser], 25]);

      const result = await service.getUsers({ page: 1, pageSize: 10 } as any);

      expect(result.pagination.totalPages).toBe(3);
    });

    it('applies fullName ILIKE filter', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getUsers({ page: 1, pageSize: 10, filters: { fullName: 'Alice' } } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith(
        'user.fullName ILIKE :fullName',
        { fullName: '%Alice%' },
      );
    });

    it('applies passengerLevel equality filter', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getUsers({ page: 1, pageSize: 10, filters: { passengerLevel: 'Gold' } } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith(
        'user.passengerLevel = :passengerLevel',
        { passengerLevel: 'Gold' },
      );
    });

    it('applies role array-contains filter', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getUsers({ page: 1, pageSize: 10, filters: { role: 'Admin' } } as any);

      expect(mockQb.andWhere).toHaveBeenCalledWith(
        ':role = ANY(user.roles)',
        { role: 'Admin' },
      );
    });

    it('falls back to "id" when sortBy is not in allowlist', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getUsers({ page: 1, pageSize: 10, sortBy: 'injected_field', sortOrder: 'ASC' } as any);

      expect(mockQb.orderBy).toHaveBeenCalledWith('user.id', 'ASC');
    });

    it('normalises sortOrder to ASC when not explicitly DESC', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getUsers({ page: 1, pageSize: 10, sortBy: 'fullName', sortOrder: 'asc' } as any);

      expect(mockQb.orderBy).toHaveBeenCalledWith('user.fullName', 'ASC');
    });

    it('uses DESC sort order when specified', async () => {
      mockQb.getManyAndCount.mockResolvedValue([[], 0]);

      await service.getUsers({ page: 1, pageSize: 10, sortBy: 'email', sortOrder: 'DESC' } as any);

      expect(mockQb.orderBy).toHaveBeenCalledWith('user.email', 'DESC');
    });
  });

  // ─── findOne ──────────────────────────────────────────────────────────────

  describe('findOne', () => {
    it('returns the user when the id exists', async () => {
      repo.findOne.mockResolvedValue(mockUser);
      expect(await service.findOne(1)).toEqual(mockUser);
    });

    it('returns null when the id does not exist', async () => {
      repo.findOne.mockResolvedValue(null);
      expect(await service.findOne(999)).toBeNull();
    });
  });

  // ─── findOneByUsername ────────────────────────────────────────────────────

  describe('findOneByUsername', () => {
    it('delegates to repository with the correct field', async () => {
      repo.findOneBy.mockResolvedValue(mockUser);

      const result = await service.findOneByUsername('testuser');

      expect(repo.findOneBy).toHaveBeenCalledWith({ username: 'testuser' });
      expect(result).toEqual(mockUser);
    });

    it('returns null for an unknown username', async () => {
      repo.findOneBy.mockResolvedValue(null);
      expect(await service.findOneByUsername('ghost')).toBeNull();
    });
  });

  // ─── findOneByEmail ───────────────────────────────────────────────────────

  describe('findOneByEmail', () => {
    it('delegates to repository with the correct field', async () => {
      repo.findOneBy.mockResolvedValue(mockUser);

      await service.findOneByEmail('test@test.com');

      expect(repo.findOneBy).toHaveBeenCalledWith({ email: 'test@test.com' });
    });

    it('returns null for an unknown email', async () => {
      repo.findOneBy.mockResolvedValue(null);
      expect(await service.findOneByEmail('nobody@nowhere.com')).toBeNull();
    });
  });

  // ─── findOneByEmailOrUsername ─────────────────────────────────────────────

  describe('findOneByEmailOrUsername', () => {
    it('searches by both email and username in a single query', async () => {
      repo.findOne.mockResolvedValue(mockUser);

      const result = await service.findOneByEmailOrUsername('testuser');

      expect(repo.findOne).toHaveBeenCalledWith({
        where: [{ email: 'testuser' }, { username: 'testuser' }],
      });
      expect(result).toEqual(mockUser);
    });
  });

  // ─── createUser ───────────────────────────────────────────────────────────

  describe('createUser', () => {
    it('saves a user with a bcrypt-hashed password', async () => {
      repo.findOneBy.mockResolvedValue(null); // no conflicts
      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPwd');
      repo.save.mockResolvedValue(mockUser);

      const result = await service.createUser({
        fullName: 'Test User',
        username: 'testuser',
        password: 'plaintext',
      } as any);

      expect(repo.save).toHaveBeenCalledWith(
        expect.objectContaining({ password: 'hashedPwd' }),
      );
      expect(result).toEqual(mockUser);
    });

    it('throws ConflictException when the username is already taken', async () => {
      repo.findOneBy.mockResolvedValue(mockUser); // username conflict

      await expect(
        service.createUser({ username: 'testuser', password: 'pwd', fullName: 'X' } as any),
      ).rejects.toThrow(ConflictException);
    });

    it('throws ConflictException when the email is already taken', async () => {
      repo.findOneBy
        .mockResolvedValueOnce(null)      // username OK
        .mockResolvedValueOnce(mockUser); // email conflict

      await expect(
        service.createUser({ username: 'newuser', email: 'test@test.com', password: 'pwd', fullName: 'X' } as any),
      ).rejects.toThrow(ConflictException);
    });

    it('does not check username uniqueness when no username is provided', async () => {
      repo.findOneBy.mockResolvedValue(null);
      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      repo.save.mockResolvedValue(mockUser);

      await service.createUser({ fullName: 'No Username', password: 'pwd' } as any);

      // findOneBy called at most once (email check only, and only if email exists)
      expect(repo.findOneBy).not.toHaveBeenCalledWith({ username: undefined });
    });
  });

  // ─── updateUser ───────────────────────────────────────────────────────────

  describe('updateUser', () => {
    it('throws NotFoundException when user does not exist', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(service.updateUser(999, { fullName: 'X' } as any))
        .rejects.toThrow(NotFoundException);
    });

    it('updates non-sensitive fields and returns the refreshed record', async () => {
      const updated = { ...mockUser, fullName: 'Updated Name' };
      repo.findOne
        .mockResolvedValueOnce(mockUser)
        .mockResolvedValueOnce(updated);
      mockQb.getOne.mockResolvedValue(null); // no conflict
      repo.update.mockResolvedValue(undefined);

      const result = await service.updateUser(1, { fullName: 'Updated Name' } as any);

      expect(repo.update).toHaveBeenCalledWith(1, expect.objectContaining({ fullName: 'Updated Name' }));
      expect(result.fullName).toBe('Updated Name');
    });

    it('throws ConflictException when the new username is taken by another user', async () => {
      repo.findOne.mockResolvedValue(mockUser);
      mockQb.getOne.mockResolvedValue({ id: 2, username: 'taken' }); // conflict found

      await expect(service.updateUser(1, { username: 'taken' } as any))
        .rejects.toThrow(ConflictException);
    });

    it('throws ConflictException when the new email is taken by another user', async () => {
      repo.findOne.mockResolvedValue(mockUser);
      mockQb.getOne
        .mockResolvedValueOnce(null)                         // username conflict check passes
        .mockResolvedValueOnce({ id: 2, email: 'taken@e.com' }); // email conflict

      await expect(
        service.updateUser(1, { username: 'newname', email: 'taken@e.com' } as any),
      ).rejects.toThrow(ConflictException);
    });

    it('hashes the new password before storing', async () => {
      repo.findOne.mockResolvedValue(mockUser);
      mockQb.getOne.mockResolvedValue(null);
      (bcrypt.genSalt as jest.Mock).mockResolvedValue('salt');
      (bcrypt.hash as jest.Mock).mockResolvedValue('newHashed');
      repo.update.mockResolvedValue(undefined);
      repo.findOne.mockResolvedValueOnce(mockUser).mockResolvedValueOnce(mockUser);

      await service.updateUser(1, { password: 'newPlaintext' } as any);

      expect(repo.update).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ password: 'newHashed' }),
      );
    });

    it('throws InternalServerErrorException when the repository update fails', async () => {
      repo.findOne.mockResolvedValue(mockUser);
      mockQb.getOne.mockResolvedValue(null);
      repo.update.mockRejectedValue(new Error('DB down'));

      await expect(service.updateUser(1, { fullName: 'Updated' } as any))
        .rejects.toThrow(InternalServerErrorException);
    });
  });
});
