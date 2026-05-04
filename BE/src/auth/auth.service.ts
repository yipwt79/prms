import { 
  Injectable, 
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { UsersService } from '@app/users/users.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import * as bcrypt from "bcrypt";
import { isError } from '@app/utils/errors';
import { User } from "@app/users/user.entity";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private configService: ConfigService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<any> {
    this.logger.debug('AuthService.validateUser');
    const user = await this.usersService.findOneByUsername(username);

    if (user) {
      const { password: passwordHash, ...result } = user;
      const isMatch = await bcrypt.compare(password, passwordHash);
      if (isMatch) {
        return result;
      }
    }
    return null;
  }

  // async validateUser2(identifier: string, password: string): Promise<any> {
  //   this.logger.debug('AuthService.validateUser');
  //   const user = await this.usersService.findOneByEmailOrUsername(identifier);

  //   if (user) {
  //     const { password: passwordHash, ...result } = user;
  //     const isMatch = await bcrypt.compare(password, passwordHash);
  //     if (isMatch) {
  //       return result;
  //     }
  //   }
  //   return null;
  // }

  async loginV2(user: any, response: Response, redirect=false) {
    try {
      const expirationMs = parseInt(
        this.configService.getOrThrow('jwt.access_token_expiration_ms'),
      );
      const refreshExpirationMs = parseInt(
        this.configService.getOrThrow('jwt.refresh_token_expiration_ms'),
      );

      const expiresAccessToken = new Date(Date.now() + expirationMs);
      const expiresRefreshToken = new Date(Date.now() + refreshExpirationMs);

      const userData = {
        id: user.id,
        accountUuid: user.accountUuid,
        email: user.email,
        username: user.username,
        fullName: user.fullName,
        roles: user.roles,
        passengerLevel: user.passengerLevel,
      };

      const tokenPayload = {
        userData,
      };

      const accessToken = this.jwtService.sign(tokenPayload, {
        secret: this.configService.getOrThrow('jwt.access_token_secret'),
        expiresIn: `${this.configService.getOrThrow(
          'jwt.access_token_expiration_ms',
        )}ms`,
      });

      const refreshToken = this.jwtService.sign(tokenPayload, {
        secret: this.configService.getOrThrow('jwt.refresh_token_secret'),
        expiresIn: `${this.configService.getOrThrow(
          'jwt.refresh_token_expiration_ms',
        )}ms`,
      });

      await this.usersService.updateUser(user.id, {
        refreshToken: await bcrypt.hash(refreshToken, 10),
      });

      response.cookie('Authentication', accessToken, {
        httpOnly: true,
        secure: this.configService.get('env') === 'production',
        expires: expiresAccessToken,
      });

      response.cookie('Refresh', refreshToken, {
        httpOnly: true,
        secure: this.configService.get('env') === 'production',
        expires: expiresRefreshToken,
      });

      if (redirect) {
        const redirectUrl = new URL(
          this.configService.getOrThrow('auth.ui_redirect'),
        );
        redirectUrl.searchParams.append('userId', user.accountUuid);
        return response.redirect(redirectUrl.toString());
      }

      return response.json({
        user: userData,
        jwt: {
          access_token: accessToken,
          access_token_expires: expiresAccessToken,
          refresh_token: refreshToken,
          refresh_token_expires: expiresRefreshToken
        }
      });
    } catch (error) {
      if (isError(error)) {
        this.logger.error('Login error:', {
          error: error.message,
          userId: user.id,
          stack: error.stack,
        });
        throw new UnauthorizedException(
          'Failed to process login. Please try again.',
        );
      }
    }
  }

  async signOut(user: any, response: Response) {
    try {
      await this.usersService.updateUser(user.id, { refreshToken: null });
      response.clearCookie('Authentication');
      response.clearCookie('Refresh');
      response.status(200).json({ message: 'Successfully signed out' });
    } catch (error) {
      if (isError(error)) {
        this.logger.error('Sign out error:', {
          error: error.message,
          userId: user.id,
          stack: error.stack,
        });
      }
      throw new UnauthorizedException('Failed to process sign out');
    }
  }

  async verifyUserRefreshToken(
    refreshToken: string,
    user: any,
  ): Promise<User> {
    console.log('verifyUserRefreshToken');
    try {
      console.log('user:', user);
      const userData = await this.usersService.findOne(user.id);
      const refreshTokenMatches = await bcrypt.compare(
        refreshToken,
        userData.refreshToken,
      );
      if (!refreshTokenMatches) {
        throw new UnauthorizedException();
      }
      return userData;
    } catch (error) {
      this.logger.error('Verify user refresh token error', error);
      throw new UnauthorizedException('Refresh token is not valid');
    }
  }
}
