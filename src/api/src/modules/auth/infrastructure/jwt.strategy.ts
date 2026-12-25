import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, JwtFromRequestFunction } from 'passport-jwt';
import * as process from 'node:process';
import { JwtPayload, JwtUser } from '../types/auth.types';
import { UserService } from '../services/user.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userService: UserService) {
    const jwtSecret = process.env.JWT_SECRET_KEY;

    if (!jwtSecret) {
      throw new Error('JWT_SECRET_KEY is not defined');
    }

    const jwtFromRequest: JwtFromRequestFunction = ExtractJwt.fromAuthHeaderAsBearerToken();

    super({
      jwtFromRequest,
      secretOrKey: jwtSecret,
    });
  }

  /**
   * Преобразует JWT payload в объект user (userId, roles) для request.user.
   * Принимает только access-токен и берёт актуальные роли из базы.
   * @param payload — payload из JWT
   * @returns объект пользователя
   */
  async validate(payload: JwtPayload): Promise<JwtUser> {
    if (payload.type !== 'access' || !payload.sub) {
      throw new UnauthorizedException('Invalid token type');
    }

    const user = await this.userService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }

    return {
      userId: payload.sub,
      roles: user.roles ?? [],
    };
  }
}
