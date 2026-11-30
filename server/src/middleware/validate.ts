import { Request } from 'express';
import { ZodError, ZodSchema } from 'zod';
import { ApiError } from '../utils/ApiError';

function details(error: ZodError): Array<{ path: string; message: string }> {
  return error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }));
}

function firstMessage(error: ZodError): string {
  return error.issues[0]?.message || 'Please check the values and try again.';
}

export function parseBody<T>(schema: ZodSchema<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(400, firstMessage(result.error), details(result.error));
  }
  return result.data;
}

export function parseQuery<T>(schema: ZodSchema<T>, query: Request['query']): T {
  const flat: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(query)) {
    const single = Array.isArray(value) ? value[0] : value;
    if (typeof single === 'string' && single.trim() === '') continue;
    flat[key] = single;
  }

  const result = schema.safeParse(flat);
  if (!result.success) {
    throw new ApiError(400, firstMessage(result.error), details(result.error));
  }
  return result.data;
}
