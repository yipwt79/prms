import { ExtractJwt, Strategy } from "passport-jwt";
import { PassportStrategy } from "@nestjs/passport";
import { Injectable, Logger } from "@nestjs/common";
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);
 
  constructor(
    configService: ConfigService,
  ) {
    console.log('JwtStrategy constructor');
    console.log(configService.get('jwt'));
    
    super({
      // jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => request.cookies?.Authentication,
      ]),
      secretOrKey: configService.getOrThrow('jwt.access_token_secret'),

    });
  }

  async validate(payload: any){
    this.logger.debug('JwtStrategy.validate');
    console.log('payload:', payload);
    // return { userId: payload.sub, username: payload.username };
    return { userData: payload.userData };
  }
}