import { HEX_COLOR_PATTERN } from '../constants/security.constants';

/**
 * Проверяет, что цвет задан как hex вида #RRGGBB.
 * @param color — значение цвета
 * @returns true для корректного hex
 */
export function isHexColor(color: string | undefined | null): boolean {
  return typeof color === 'string' && HEX_COLOR_PATTERN.test(color);
}
