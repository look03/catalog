import { BadRequestException, Injectable } from '@nestjs/common';
import { QueryFailedError, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from '../entities/roles.entity';
import { ResponseCreateUser, UserByEmail, UserInfo } from '../types/auth.types';
import { USER_ROLE_NAME } from '../../../common/constants/security.constants';
import { isPasswordStrong } from '../../../common/utils/password.util';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,

    @InjectRepository(Role)
    private readonly repoRole: Repository<Role>,
  ) {}

  /**
   * Возвращает id роли по её имени (например, 'user', 'admin').
   * @param name — имя роли
   * @returns id роли или undefined
   */
  async getUserRoleIdByName(name: string): Promise<number | undefined> {
    const response = await this.repoRole.findOneBy({ name });

    return response?.id;
  }

  /**
   * Создаёт пользователя с хешем пароля и ролью из белого списка имён.
   * @param email — email пользователя
   * @param password — пароль (будет захеширован)
   * @param roleName — имя роли, по умолчанию user
   * @returns данные созданного пользователя или null, если email уже занят
   */
  async create(
    email: string,
    password: string,
    roleName = USER_ROLE_NAME,
  ): Promise<ResponseCreateUser | null> {
    if (!isPasswordStrong(password)) {
      throw new BadRequestException('Password does not meet the security policy');
    }

    const role = await this.repoRole.findOneBy({ name: roleName });
    if (!role) {
      throw new BadRequestException(`Role ${roleName} is not configured`);
    }

    const roles = [role];

    const passwordHash = await this.hashPassword(password);

    const user = this.repo.create({
      email,
      passwordHash,
      roles,
    });

    try {
      const resUser = await this.repo.save(user);
      return {
        userId: resUser.id,
        email: resUser.email,
      };
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Хеширует пароль тем же bcrypt, что и создание пользователя.
   * @param password — пароль в открытом виде
   * @returns bcrypt-хеш
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      error instanceof QueryFailedError &&
      (error as QueryFailedError & { driverError?: { code?: string } }).driverError?.code === '23505'
    );
  }

  /**
   * Возвращает email пользователя по id.
   * @param userId — id пользователя
   * @returns email или null, если пользователь не найден
   */
  async findById(userId: string): Promise<UserInfo | null> {
    const user = await this.repo.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      return null;
    }

    return {
      email: user.email,
      roles: user.roles.map((role) => role.name),
    };
  }

  /**
   * Ищет пользователя по email и возвращает данные с ролями (имена) и хешем пароля.
   * @param email — email пользователя
   * @returns данные пользователя или null
   */
  async findByEmail(email: string): Promise<UserByEmail | null> {
    const user = await this.repo.findOne({
      where: { email },
      relations: ['roles'],
    });

    if (!user) {
      return null;
    }

    return {
      userId: user.id,
      email: user.email,
      roles: user.roles.map((el) => el.name),
      passwordHash: user.passwordHash,
    };
  }

  /**
   * Проверяет совпадение пароля с сохранённым bcrypt-хешем.
   * @param passwordHash — хеш из БД
   * @param password — введённый пароль
   * @returns true при совпадении
   */
  async validatePassword(passwordHash: string, password: string): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }
}
