import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LOGIN_LOCK_TTL_SEC, LOGIN_MAX_FAILURES } from '../../../common/constants/security.constants';
import { LoginAttempt } from '../entities/login-attempt.entity';

@Injectable()
export class LoginThrottleService {
  constructor(
    @InjectRepository(LoginAttempt)
    private readonly loginAttemptRepo: Repository<LoginAttempt>,
  ) {}

  /**
   * Блокирует вход, если с этого IP уже 5 неудачных попыток в текущем окне на 2 часа.
   * Сброс вручную: DELETE FROM login_attempts WHERE ip = '...';
   * @param ip — адрес клиента
   */
  async assertNotLocked(ip: string): Promise<void> {
    const attempt = await this.loginAttemptRepo.findOne({ where: { ip } });
    if (!attempt || this.isWindowExpired(attempt.windowStartedAt)) {
      return;
    }

    if (attempt.failures >= LOGIN_MAX_FAILURES) {
      throw new HttpException('Too many login attempts', HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  /**
   * Записывает неудачный вход. Окно начинается с первой ошибки и длится 2 часа.
   * @param ip — адрес клиента
   */
  async registerFailure(ip: string): Promise<void> {
    await this.loginAttemptRepo.manager.transaction(async (manager) => {
      const repo = manager.getRepository(LoginAttempt);
      const existing = await repo.findOne({
        where: { ip },
        lock: { mode: 'pessimistic_write' },
      });
      const now = new Date();

      if (!existing || this.isWindowExpired(existing.windowStartedAt)) {
        await repo.save({
          ip,
          failures: 1,
          windowStartedAt: now,
          lockedUntil: null,
          updatedAt: now,
        });
        return;
      }

      const failures = existing.failures + 1;
      await repo.save({
        ...existing,
        failures,
        lockedUntil:
          failures >= LOGIN_MAX_FAILURES ? this.windowEndsAt(existing.windowStartedAt) : null,
        updatedAt: now,
      });
    });
  }

  /**
   * Удаляет строку IP после успешного входа.
   * @param ip — адрес клиента
   */
  async clearFailures(ip: string): Promise<void> {
    await this.loginAttemptRepo.delete({ ip });
  }

  private isWindowExpired(windowStartedAt: Date): boolean {
    return Date.now() - windowStartedAt.getTime() >= LOGIN_LOCK_TTL_SEC * 1000;
  }

  private windowEndsAt(windowStartedAt: Date): Date {
    return new Date(windowStartedAt.getTime() + LOGIN_LOCK_TTL_SEC * 1000);
  }
}
