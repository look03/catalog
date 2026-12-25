import { Module } from '@nestjs/common';
import * as IORedis from 'ioredis';
import { CqrsModule } from '@nestjs/cqrs';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './infrastructure/jwt.strategy';
import { JwtGuard } from './infrastructure/jwt.guard';
import { JwtModule } from '@nestjs/jwt';
import { commandHandlers } from './commands/handlers';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './services/user.service';
import { RefreshTokenService } from './services/refresh-token.service';
import * as process from 'node:process';
import { entitiesAuth } from './entities';
import { JwtTokenService } from './services/jwt-token.service';
import { CryptoService } from './services/crypto.service';
import { LoginThrottleService } from './services/login-throttle.service';
import { CaptchaService } from './services/captcha.service';
import { AuthSessionService } from './services/auth-session.service';

@Module({
  imports: [
    CqrsModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET_KEY,
      signOptions: { expiresIn: '15m' },
    }),
    TypeOrmModule.forFeature(entitiesAuth),
  ],
  providers: [
    ...commandHandlers,
    {
      provide: 'REDIS_CLIENT',
      useFactory: () => {
        const password = process.env.REDIS_PASSWORD;
        if (!password) {
          throw new Error('REDIS_PASSWORD is not defined');
        }

        return new IORedis.default({
          host: process.env.REDIS_HOST || 'redis',
          port: Number(process.env.REDIS_PORT || 6379),
          password,
        });
      },
    },
    JwtStrategy,
    JwtGuard,
    UserService,
    RefreshTokenService,
    JwtTokenService,
    CryptoService,
    LoginThrottleService,
    CaptchaService,
    AuthSessionService,
  ],
  controllers: [AuthController],
  exports: ['REDIS_CLIENT', UserService, RefreshTokenService, JwtTokenService, CryptoService],
})
export class AuthModule {}
