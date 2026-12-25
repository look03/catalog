import {
  PASSWORD_HAS_DIGIT,
  PASSWORD_HAS_LETTER,
  PASSWORD_MIN_LENGTH,
} from '../constants/security.constants';

/**
 * Проверяет пароль по тем же правилам, что и форма регистрации: длина, буква и цифра.
 * @param password — пароль в открытом виде
 * @returns true, если пароль проходит политику
 */
export function isPasswordStrong(password: string): boolean {
  return (
    password.length >= PASSWORD_MIN_LENGTH &&
    PASSWORD_HAS_LETTER.test(password) &&
    PASSWORD_HAS_DIGIT.test(password)
  );
}
