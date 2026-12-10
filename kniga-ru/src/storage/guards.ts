/** Примитивы проверки формы данных: всё, что приходит из JSON, сначала unknown. */

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

/** Целое число, опционально в диапазоне. */
export function isInteger(value: unknown, min?: number, max?: number): value is number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    return false;
  }
  if (min !== undefined && value < min) {
    return false;
  }
  return !(max !== undefined && value > max);
}

export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Строка ISO-даты, из которой получается корректная дата. */
export function isIsoDateTime(value: unknown): value is string {
  if (!isString(value)) {
    return false;
  }
  return !Number.isNaN(Date.parse(value));
}

export function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isString);
}
