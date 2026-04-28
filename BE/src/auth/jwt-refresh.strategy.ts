import { ExtractJwt, Strategy } from "passport-jwt";
import { PassportStrategy } from "@nestjs/passport";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { AuthService } from "./auth.service";

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  private readonly logger = new Logger(JwtRefreshStrategy.name);
 
  constructor(
    configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    console.log('JwtRefreshStrategy.constructor');
    console.log(configService.get('jwt'));
    super({
      // jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => request.cookies?.Refresh,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow('jwt.refresh_token_secret'),
      passReqToCallback: true,
    });
  }

  async validate(request: Request, payload: any){
    console.log('cookies.Refresh:', request.cookies?.Refresh);
    return this.authService.verifyUserRefreshToken(
      request.cookies?.Refresh,
      payload.userData,
    );
  }
}