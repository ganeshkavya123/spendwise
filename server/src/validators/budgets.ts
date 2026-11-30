import { z } from 'zod';
import { moneySchema, monthQuerySchema, monthSchema, yearSchema } from './common';

export const budgetQuerySchema = monthQuerySchema;

export const budgetBodySchema = z.object({
  categoryId: z.union([z.null(), z.coerce.number().int().positive('Choose a valid category.')]),
  amount: moneySchema,
  month: monthSchema,
  year: yearSchema,
});
