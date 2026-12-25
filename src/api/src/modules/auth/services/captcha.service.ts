import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { createHash, randomInt, randomUUID, timingSafeEqual } from 'crypto';
import Redis from 'ioredis';
import sharp from 'sharp';
import {
  CAPTCHA_ALPHABET,
  CAPTCHA_LENGTH,
  CAPTCHA_TTL_SEC,
} from '../../../common/constants/security.constants';

const GLYPHS: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01111', '10000', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
};

export type CaptchaChallenge = {
  captchaId: string;
  image: string;
};

@Injectable()
export class CaptchaService {
  constructor(
    @Inject('REDIS_CLIENT')
    private readonly redisClient: Redis,
  ) {}

  /**
   * Создаёт SVG-капчу и сохраняет хеш ответа в Redis на короткое время.
   * @returns id задания и картинка в виде data URI
   */
  async create(): Promise<CaptchaChallenge> {
    const captchaId = randomUUID();
    const answer = this.randomText();
    await this.redisClient.set(
      this.getKey(captchaId),
      this.hashAnswer(answer.toLowerCase()),
      'EX',
      CAPTCHA_TTL_SEC,
    );

    return {
      captchaId,
      image: await this.toPngDataUri(this.renderSvg(answer)),
    };
  }

  /**
   * Проверяет ответ и сразу удаляет задание, чтобы его нельзя было подобрать повторно.
   * @param captchaId — id выданной капчи
   * @param captcha — ответ пользователя
   */
  async consume(captchaId: string, captcha: string): Promise<void> {
    const stored = await this.redisClient.getdel(this.getKey(captchaId));
    const actual = this.hashAnswer(captcha.trim().toLowerCase());
    const expected = stored || this.hashAnswer('invalid-captcha');

    if (!stored || !this.hashesMatch(expected, actual)) {
      throw new BadRequestException('Invalid captcha');
    }
  }

  private hashAnswer(answer: string): string {
    return createHash('sha256').update(answer).digest('hex');
  }

  private hashesMatch(left: string, right: string): boolean {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    if (leftBuffer.length !== rightBuffer.length) {
      return false;
    }
    return timingSafeEqual(leftBuffer, rightBuffer);
  }

  private getKey(captchaId: string): string {
    return `captcha:${captchaId}`;
  }

  private randomText(): string {
    return Array.from({ length: CAPTCHA_LENGTH }, () => {
      const index = randomInt(CAPTCHA_ALPHABET.length);
      return CAPTCHA_ALPHABET[index];
    }).join('');
  }

  private renderSvg(text: string): string {
    const width = 180;
    const height = 56;
    const chars = [...text]
      .map((char, index) => {
        const x = 16 + index * 32;
        const y = 12 + randomInt(-3, 4);
        const rotate = randomInt(-16, 17);
        return `<g transform="translate(${x} ${y}) rotate(${rotate} 12 16)">${this.renderGlyph(char)}</g>`;
      })
      .join('');
    const noise = Array.from({ length: 4 }, () => {
      const x1 = randomInt(width);
      const y1 = randomInt(height);
      const x2 = randomInt(width);
      const y2 = randomInt(height);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#98a2b3" stroke-width="1"/>`;
    }).join('');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#f7f8fa"/>${noise}${chars}</svg>`;
  }

  private renderGlyph(char: string): string {
    const rows = GLYPHS[char] || GLYPHS.A;
    const cell = 4;
    return rows
      .map((row, rowIndex) =>
        [...row]
          .map((bit, columnIndex) =>
            bit === '1'
              ? `<rect x="${columnIndex * cell}" y="${rowIndex * cell}" width="${cell - 1}" height="${cell - 1}" fill="#141414"/>`
              : '',
          )
          .join(''),
      )
      .join('');
  }

  private async toPngDataUri(svg: string): Promise<string> {
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
  }
}
