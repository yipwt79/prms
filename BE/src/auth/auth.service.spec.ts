import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '@app/users/users.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
  genSalt: jest.fn(),
}));
import * as bcrypt from 'bcrypt';

const mockUser = {
  id: 1,
  accountUuid: 'uuid-abc',
  email: 'test@test.com',
  username: 'testuser',
  fullName: 'Test User',
  roles: ['User'],
  passengerLevel: 'Silver',
  password: 'hashedPassword',
  refreshToken: 'hashedRefreshToken',
};

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let configService: jest.Mocked<ConfigService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findOneByUsername: jest.fn(),
            findOne: jest.fn(),
            updateUser: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
            getOrThrow: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: { sign: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    configService = module.get(ConfigService);
    jwtService = module.get(JwtService);
  });

  // ─── validateUser ─────────────────────────────────────────────────────────

  describe('validateUser', () => {
    it('returns user data (without password) when credentials are correct', async () => {
      usersService.findOneByUsername.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser('testuser', 'password123');

      expect(result).not.toHaveProperty('password');
      expect(result).toMatchObject({ id: 1, username: 'testuser' });
    });

    it('returns null when password does not match', async () => {
      usersService.findOneByUsername.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser('testuser', 'wrongpassword');

      expect(result).toBeNull();
    });

    it('returns null when the user does not exist', async () => {
      usersService.findOneByUsername.mockResolvedValue(null);

      const result = await service.validateUser('ghost', 'password');

      expect(result).toBeNull();
      expect(usersService.findOneByUsername).toHaveBeenCalledWith('ghost');
    });
  });

  // ─── loginV2 ──────────────────────────────────────────────────────────────

  describe('loginV2', () => {
    let mockResp: any;

    beforeEach(() => {
      mockResp = {
        cookie: jest.fn(),
        json: jest.fn(),
        redirect: jest.fn(),
      };

      configService.getOrThrow.mockImplementation((key: string) => {
        const cfg: Record<string, string> = {
          'jwt.access_token_expiration_ms': '3600000',
          'jwt.refresh_token_expiration_ms': '86400000',
          'jwt.access_token_secret': 'access-secret',
          'jwt.refresh_token_secret': 'refresh-secret',
          'auth.ui_redirect': 'http://localhost:3001/',
        };
        return cfg[key];
      });
      configService.get.mockReturnValue('development');
      jwtService.sign.mockReturnValue('signed-token');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-refresh');
      usersService.updateUser.mockResolvedValue(mockUser as any);
    });

    it('sets two HttpOnly cookies and returns user + jwt payload', async () => {
      await service.loginV2(mockUser, mockResp);

      expect(mockResp.cookie).toHaveBeenCalledTimes(2);
      expect(mockResp.cookie).toHaveBeenCalledWith('Authentication', expect.any(String), expect.any(Object));
      expect(mockResp.cookie).toHaveBeenCalledWith('Refresh', expect.any(String), expect.any(Object));
      expect(mockResp.json).toHaveBeenCalledWith(
        expect.objectContaining({
          user: expect.objectContaining({ id: 1, username: 'testuser' }),
          jwt: expect.objectContaining({ access_token: 'signed-token' }),
        }),
      );
    });

    it('stores hashed refresh token on the user record', async () => {
      await service.loginV2(mockUser, mockResp);

      expect(usersService.updateUser).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ refreshToken: 'hashed-refresh' }),
      );
    });

    it('redirects (with accountUuid in URL) when redirect=true', async () => {
      await service.loginV2(mockUser, mockResp, true);

      expect(mockResp.redirect).toHaveBeenCalled();
      const url: string = (mockResp.redirect as jest.Mock).mock.calls[0][0];
      expect(url).toContain('uuid-abc');
    });

    it('throws UnauthorizedException when config lookup fails', async () => {
      configService.getOrThrow.mockImplementation(() => {
        throw new Error('missing config');
      });

      await expect(service.loginV2(mockUser, mockResp)).rejects.toThrow(UnauthorizedException);
    });
  });

  // ─── signOut ──────────────────────────────────────────────────────────────

  describe('signOut', () => {
    let mockResp: any;

    beforeEach(() => {
      mockResp = {
        clearCookie: jest.fn(),
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };
    });

    it('clears both cookies and nullifies the refresh token', async () => {
      usersService.updateUser.mockResolvedValue(mockUser as any);

      await service.signOut(mockUser, mockResp);

      expect(usersService.updateUser).toHaveBeenCalledWith(1, { refreshToken: null });
      expect(mockResp.clearCookie).toHaveBeenCalledWith('Authentication');
      expect(mockResp.clearCookie).toHaveBeenCalledWith('Refresh');
      expect(mockResp.json).toHaveBeenCalledWith({ message: 'Successfully signed out' });
    });

    it('throws UnauthorizedException when updateUser fails', async () => {
      usersService.updateUser.mockRejectedValue(new Error('DB error'));

      await expect(service.signOut(mockUser, mockResp)).rejects.toThrow(UnauthorizedException);
    });
  });

  // ─── verifyUserRefreshToken ────────────────────────────────────────────────

  describe('verifyUserRefreshToken', () => {
    it('returns the user when the refresh token matches the stored hash', async () => {
      usersService.findOne.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.verifyUserRefreshToken('valid-token', { id: 1 });

      expect(result).toEqual(mockUser);
    });

    it('throws UnauthorizedException when the refresh token does not match', async () => {
      usersService.findOne.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.verifyUserRefreshToken('bad-token', { id: 1 }))
        .rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when the user cannot be found', async () => {
      usersService.findOne.mockResolvedValue(null);

      await expect(service.verifyUserRefreshToken('any-token', { id: 999 }))
        .rejects.toThrow(UnauthorizedException);
    });
  });
});
