import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'crypto';
import { JWT } from '../constants/jwt.constants';
import { Tokens } from '../types/auth.types';
import { CryptoService } from './crypto.service';
import { JwtTokenService } from './jwt-token.service';
import { RefreshTokenService } from './refresh-token.service';

@Injectable()
export class AuthSessionService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly cryptoService: CryptoService,
  ) {}

  /**
   * Создаёт refresh-сессию и возвращает зашифрованный access-токен.
   * @param userId — id пользователя
   * @param roles — роли пользователя
   * @returns access-токен и sessionId
   */
  async issueTokens(userId: string, roles: string[]): Promise<Tokens> {
    const sessionId = randomUUID();
    const jti = randomUUID();
    const payload = { sub: userId, roles, type: 'access' as const };
    const accessToken = this.jwtService.sign(payload, { expiresIn: JWT.ACCESS_TOKEN_EXPIRES_IN });
    const refreshToken = this.jwtTokenService.createJwtRefreshToken(payload, {
      sid: sessionId,
      jti,
    });

    await this.refreshTokenService.saveSession(sessionId, userId, refreshToken, jti);

    return {
      accessToken: this.cryptoService.encrypt(accessToken),
      sessionId,
    };
  }
}
