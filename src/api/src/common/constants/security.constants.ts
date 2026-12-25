export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_HAS_LETTER = /[A-Za-z]/;
export const PASSWORD_HAS_DIGIT = /\d/;

export const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const CSV_MAX_BYTES = 2 * 1024 * 1024;
export const IMAGE_MAX_COUNT = 5;
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
export const ALLOWED_SHARP_FORMATS = ['jpeg', 'png', 'webp'] as const;

export const API_THROTTLE_TTL_MS = 60_000;
export const API_THROTTLE_LIMIT = 120;
export const AUTH_THROTTLE_TTL_MS = 60_000;
export const AUTH_THROTTLE_LIMIT = 5;
export const CAPTCHA_THROTTLE_LIMIT = 30;
export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_LOCK_TTL_SEC = 2 * 60 * 60;
export const CAPTCHA_TTL_SEC = 5 * 60;
export const CAPTCHA_LENGTH = 5;
export const CAPTCHA_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const PAGINATION_MAX_LIMIT = 100;
export const BULK_DELETE_MAX_IDS = 100;

export const SESSION_TTL_SEC = 7 * 24 * 60 * 60;
export const SESSION_TTL_MS = SESSION_TTL_SEC * 1000;

export const USER_ROLE_NAME = 'user';
export const ADMIN_ROLE_NAME = 'admin';
