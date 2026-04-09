import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 's3cr3t_k3y_4rk4n0_b4nk1ng_pl4tf0rm_2026',
    });
  }

  validate(payload: JwtPayload): { clientId: string; email: string } {
    return { clientId: payload.sub, email: payload.email };
  }
}
