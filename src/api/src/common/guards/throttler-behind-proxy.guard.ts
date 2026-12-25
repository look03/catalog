import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class ThrottlerBehindProxyGuard extends ThrottlerGuard {
  /**
   * Берёт клиентский IP из req.ips после trust proxy, иначе из req.ip.
   * @param req — входящий запрос
   * @returns ключ лимитера
   */
  protected getTracker(req: Record<string, any>): Promise<string> {
    const tracker = Array.isArray(req.ips) && req.ips.length > 0 ? req.ips[0] : req.ip;
    return Promise.resolve(tracker);
  }
}
