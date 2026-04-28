import {
  Body,
  Controller,
  Get,
  Post,
  HttpCode,
  HttpStatus,
  Request, Req,
  Response, Res,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiBearerAuth, ApiCookieAuth } from '@nestjs/swagger';
// import { AuthGuard } from './auth.guard';
import { LocalAuthGuard } from './local-auth.guard';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtRefreshAuthGuard } from './jwt-refresh-auth.guard';
// import { GoogleAuthGuard } from './google-auth.guard';
// import { CurrentUser } from './current-user.decorator';
import { User } from "@app/users/user.entity";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private authService: AuthService) {}

  @ApiOperation({ summary: 'Login with username and password' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        identifier: {
          type: 'string',
          description: 'Username',
          example: 'johndoe',
        },
        password: { type: 'string', example: 'secret123' },
      },
      required: ['identifier', 'password'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Sets HttpOnly cookies (Authentication, Refresh) and returns user info with JWT tokens',
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            accountUuid: { type: 'string', example: 'a1b2c3d4-...' },
            email: { type: 'string', example: 'johndoe@example.com' },
            username: { type: 'string', example: 'johndoe' },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
          },
        },
        jwt: {
          type: 'object',
          properties: {
            access_token: { type: 'string', description: 'JWT access token (also set as HttpOnly Authentication cookie)' },
            access_token_expires: { type: 'string', format: 'date-time', description: 'Access token expiry timestamp' },
            refresh_token: { type: 'string', description: 'JWT refresh token (also set as HttpOnly Refresh cookie)' },
            refresh_token_expires: { type: 'string', format: 'date-time', description: 'Refresh token expiry timestamp' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid email format' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(
    @Request() req,
    @Response() resp
  ) {
    this.logger.debug('req:', req.user);
    return this.authService.loginV2(req.user, resp);
  }

  @ApiOperation({ summary: 'Get the current authenticated user profile' })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: 'Returns the JWT payload for the authenticated user',
    schema: {
      type: 'object',
      properties: {
        userData: {
          type: 'object',
          properties: {
            accountUuid: { type: 'string' },
            email: { type: 'string' },
            username: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(
    @Request() req
  ) {
    return req.user;
  }

  @ApiOperation({ summary: 'Refresh access token using refresh token cookie' })
  @ApiCookieAuth('Refresh')
  @ApiResponse({
    status: 200,
    description: 'Issues new access and refresh tokens, sets updated HttpOnly cookies',
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            accountUuid: { type: 'string', example: 'a1b2c3d4-...' },
            email: { type: 'string', example: 'johndoe@example.com' },
            username: { type: 'string', example: 'johndoe' },
            firstName: { type: 'string', example: 'John' },
            lastName: { type: 'string', example: 'Doe' },
          },
        },
        jwt: {
          type: 'object',
          properties: {
            access_token: { type: 'string' },
            access_token_expires: { type: 'string', format: 'date-time' },
            refresh_token: { type: 'string' },
            refresh_token_expires: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  @Post('refresh')
  @UseGuards(JwtRefreshAuthGuard)
  async refresh(
    @Request() req,
    // @Res({ passthrough: true }) resp: Response, 
    @Response() resp
  ) {
    console.log('AuthController.refresh');
    return await this.authService.loginV2(req.user, resp);
  }

  @ApiOperation({ summary: 'Sign out the current user' })
  @ApiCookieAuth('Authentication')
  @ApiResponse({ status: 200, description: 'Clears auth cookies and returns success message', schema: { type: 'object', properties: { message: { type: 'string', example: 'Successfully signed out' } } } })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @Post('signout')
  @UseGuards(JwtAuthGuard)
  async signOut(
    @Request() req,
    @Response() resp,
  ) {
    console.log('authService.signOut');
    console.log('user:', req.user);
    await this.authService.signOut(req.user.userData, resp);
  }
  
  // initial google auth
  // @Get('google')
  // @UseGuards(GoogleAuthGuard)
  // loginGoogle() {}

  // @Get('google/callback')
  // @UseGuards(GoogleAuthGuard)
  // async loginGoogleCallback(
  //   @CurrentUser() user: User,
  //   @Response({ passthrough: true }) resp,
  // ) {
  //   await this.authService.loginV2(user, resp, true);
  // }
}
