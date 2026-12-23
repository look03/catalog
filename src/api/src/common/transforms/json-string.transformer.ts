import { BadRequestException } from '@nestjs/common';
import { plainToInstance, type TransformFnParams } from 'class-transformer';

function parseJsonQueryValue(value: unknown): unknown {
  if (value == null || value === '') {
    return undefined;
  }

  if (typeof value !== 'string') {
    return value;
  }

  try {
    return JSON.parse(value) as unknown;
  } catch {
    throw new BadRequestException('Invalid JSON string');
  }
}

/**
 * Разбирает JSON-строку из query и превращает объект в экземпляр DTO.
 * Без plainToInstance вложенные поля остаются plain object и whitelist их отбрасывает.
 */
export function TransformJsonDto<T extends object>(cls: new () => T) {
  return (params: TransformFnParams): T | unknown => {
    const parsed = parseJsonQueryValue(params.value);

    if (parsed == null) {
      return undefined;
    }

    if (typeof parsed !== 'object' || Array.isArray(parsed)) {
      return parsed;
    }

    return plainToInstance(cls, parsed);
  };
}
