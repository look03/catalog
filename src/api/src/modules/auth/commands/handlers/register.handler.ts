import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { RegisterCommand } from '../impl/register.command';
import { UserService } from '../../services/user.service';
import { USER_ROLE_NAME } from '../../../../common/constants/security.constants';

export type RegisterResult = {
  accepted: true;
};

@CommandHandler(RegisterCommand)
export class RegisterHandler implements ICommandHandler<RegisterCommand> {
  constructor(private readonly usersRepo: UserService) {}

  /**
   * Принимает регистрацию с ролью user. Занятый email не раскрывается:
   * ответ одинаковый и для нового, и для уже существующего адреса.
   * @param command — команда с email и паролем
   * @returns одинаковый признак принятия запроса
   */
  async execute(command: RegisterCommand): Promise<RegisterResult> {
    const existingUser = await this.usersRepo.findByEmail(command.email);
    if (existingUser) {
      await this.usersRepo.hashPassword(command.password);
      return { accepted: true };
    }

    await this.usersRepo.create(command.email, command.password, USER_ROLE_NAME);
    return { accepted: true };
  }
}
