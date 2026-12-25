import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { LoginCommand } from '../impl/login.command';
import { UserService } from '../../services/user.service';
import { UnauthorizedException } from '@nestjs/common';
import { Tokens } from '../../types/auth.types';
import { LoginThrottleService } from '../../services/login-throttle.service';
import { AuthSessionService } from '../../services/auth-session.service';

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand> {
  constructor(
    private readonly userService: UserService,
    private readonly loginThrottleService: LoginThrottleService,
    private readonly authSessionService: AuthSessionService,
  ) {}

  /**
   * Проверяет email и пароль, создаёт сессию и refresh-токен, возвращает зашифрованный access-токен и sessionId.
   * @param command — команда с email, паролем и IP
   * @returns зашифрованный access-токен и sessionId
   */
  async execute(command: LoginCommand): Promise<Tokens> {
    await this.loginThrottleService.assertNotLocked(command.ip);

    const user = await this.userService.findByEmail(command.email);

    if (!user) {
      await this.loginThrottleService.registerFailure(command.ip);
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.userService.validatePassword(
      user.passwordHash,
      command.password,
    );

    if (!isPasswordValid) {
      await this.loginThrottleService.registerFailure(command.ip);
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.loginThrottleService.clearFailures(command.ip);

    return this.authSessionService.issueTokens(user.userId, user.roles);
  }
}
