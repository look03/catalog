import { SESSION_TTL_SEC } from '../../../common/constants/security.constants';

export const JWT = {
  ACCESS_TOKEN_EXPIRES_IN: '15m',
  REFRESH_TOKEN_EXPIRES_IN: '7d',

  REFRESH_TTL_SEC: SESSION_TTL_SEC,
  REFRESH_RENEW_THRESHOLD_SEC: 60 * 60 * 24,
} as const;
