import { ApiError } from './ApiError';

export function parseId(value: string): number {
  if (!/^\d+$/.test(value)) {
    throw new ApiError(400, 'Invalid id.');
  }
  return Number(value);
}

export function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === '23505';
}
