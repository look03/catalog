import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  AUTH_THROTTLE_LIMIT,
  AUTH_THROTTLE_TTL_MS,
  CAPTCHA_THROTTLE_LIMIT,
} from '../../common/constants/security.constants';
import { CommandBus } from '@nestjs/cqrs';
import { LoginCommand } from './commands/impl/login.command';
import { RegisterCommand } from './commands/impl/register.command';
import { RefreshCommand } from './commands/impl/refresh.command';
import { LogoutCommand } from './commands/impl/logout.command';
import { JwtGuard } from './infrastructure/jwt.guard';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtUser, Tokens, UserInfo } from './types/auth.types';
import type { RegisterResult } from './commands/handlers/register.handler';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { DecryptJwtGuard } from './infrastructure/decript.guard';
import { UserService } from './services/user.service';
import { CaptchaService, CaptchaChallenge } from './services/captcha.service';

@Controller('auth/')
@ApiTags('auth')
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly userService: UserService,
    private readonly captchaService: CaptchaService,
  ) {}

  /**
   * Выдаёт новую SVG-капчу для входа и регистрации.
   * @returns id задания и картинка
   */
  @Throttle({ default: { limit: CAPTCHA_THROTTLE_LIMIT, ttl: AUTH_THROTTLE_TTL_MS } })
  @Get('captcha/')
  async getCaptcha(): Promise<CaptchaChallenge> {
    return this.captchaService.create();
  }

  /**
   * Регистрация с ролью user по умолчанию. Роли из запроса не принимаются.
   * @param body — email, пароль и капча
   * @returns одинаковый ответ, без раскрытия занятости email
   */
  @Throttle({ default: { limit: AUTH_THROTTLE_LIMIT, ttl: AUTH_THROTTLE_TTL_MS } })
  @Post('register/')
  async register(@Body() body: RegisterDto): Promise<RegisterResult> {
    await this.captchaService.consume(body.captchaId, body.captcha);
    return this.commandBus.execute(new RegisterCommand(body.email, body.password));
  }

  /**
   * Вход по email и паролю, возвращает зашифрованный access-токен и sessionId.
   * @param body — DTO с email, паролем и капчей
   * @returns access-токен и sessionId
   */
  @Throttle({ default: { limit: AUTH_THROTTLE_LIMIT, ttl: AUTH_THROTTLE_TTL_MS } })
  @Post('login/')
  async login(@Body() body: LoginDto, @Req() req: Request): Promise<Tokens> {
    await this.captchaService.consume(body.captchaId, body.captcha);
    return this.commandBus.execute(new LoginCommand(body.email, body.password, req.ip || 'unknown'));
  }

  /**
   * Обновление access-токена по sessionId из cookie.
   * @param req — запрос с cookie sessionId
   * @returns новый access-токен и sessionId
   */
  @Throttle({ default: { limit: AUTH_THROTTLE_LIMIT, ttl: AUTH_THROTTLE_TTL_MS } })
  @Post('refresh/')
  async refresh(@Req() req: Request): Promise<Tokens> {
    const sessionId = req.cookies['sessionId'] as string;

    if (!sessionId) {
      throw new UnauthorizedException('SessionId missing or invalid');
    }

    return this.commandBus.execute(new RefreshCommand(sessionId));
  }

  /**
   * Возвращает данные текущего авторизованного пользователя.
   * @param req — запрос с JWT
   * @returns email пользователя
   */
  @UseGuards(DecryptJwtGuard, JwtGuard)
  @Get('user/')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Данные текущего пользователя' })
  @ApiResponse({ status: 200, description: 'Email текущего пользователя' })
  async getUser(@Req() req: Request & { user: JwtUser }): Promise<UserInfo | null> {
    return this.userService.findById(req.user.userId);
  }

  /**
   * Выход: удаление сессии в Redis и очистка cookie sessionId. Требует JWT в заголовке.
   * @param req — запрос с cookie sessionId
   * @param res — ответ для очистки cookie
   */
  @UseGuards(DecryptJwtGuard, JwtGuard)
  @Post('logout/')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Выход пользователя (logout)' })
  @ApiResponse({ status: 200, description: 'Успешный выход, токены удалены' })
  async logout(
    @Req() req: Request & { user: JwtUser },
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const sessionId = req.cookies['sessionId'] as string;

    if (!sessionId) {
      throw new UnauthorizedException('SessionId missing or invalid');
    }

    await this.commandBus.execute(new LogoutCommand(sessionId, req.user.userId));

    res.clearCookie('sessionId', {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
    });
  }
}
