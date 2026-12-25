import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { LogoutCommand } from '../impl/logout.command';
import { RefreshTokenService } from '../../services/refresh-token.service';
import { UnauthorizedException } from '@nestjs/common';

@CommandHandler(LogoutCommand)
export class LogoutHandler implements ICommandHandler<LogoutCommand> {
  constructor(private readonly refreshTokenService: RefreshTokenService) {}

  /**
   * Удаляет сессию из Redis по sessionId.
   * @param command — команда с sessionId
   */
  async execute(command: LogoutCommand): Promise<void> {
    const session = await this.refreshTokenService.getSession(command.sessionId);
    if (!session || session.userId !== command.userId) {
      throw new UnauthorizedException('SessionId missing or invalid');
    }

    await this.refreshTokenService.deleteSession(command.sessionId);
  }
}
