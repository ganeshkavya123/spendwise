import { z } from 'zod';

export const moneySchema = z.coerce
  .number({ invalid_type_error: 'Enter a valid amount.' })
  .positive('Amount must be greater than 0.')
  .max(99_999_999.99, 'Amount is too large.')
  .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, 'Use at most 2 decimal places.');

export const monthSchema = z.coerce.number().int().min(1, 'Month must be from 1 to 12.').max(12, 'Month must be from 1 to 12.');

export const yearSchema = z.coerce
  .number()
  .int()
  .min(2000, 'Year must be 2000 or later.')
  .max(2100, 'Year must be 2100 or earlier.');

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date.')
  .refine((value) => {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day &&
      year >= 2000 &&
      year <= 2100
    );
  }, 'Choose a valid date.');

export const monthQuerySchema = z.object({
  month: monthSchema,
  year: yearSchema,
});
