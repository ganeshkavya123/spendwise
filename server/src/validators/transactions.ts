import { z } from 'zod';
import { isoDateSchema, moneySchema, monthSchema, yearSchema } from './common';

export const transactionBodySchema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(120, 'Title must be 120 characters or fewer.'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be 500 characters or fewer.')
    .nullish()
    .transform((value) => (value ? value : null)),
  amount: moneySchema,
  type: z.enum(['income', 'expense'], { required_error: 'Choose income or expense.', invalid_type_error: 'Choose income or expense.' }),
  categoryId: z.coerce.number().int().positive('Choose a category.'),
  transactionDate: isoDateSchema,
});

export const transactionQuerySchema = z
  .object({
    search: z.string().trim().max(100, 'Search must be 100 characters or fewer.').optional(),
    categoryId: z.coerce.number().int().positive('Choose a valid category.').optional(),
    type: z.enum(['income', 'expense']).optional(),
    month: monthSchema.optional(),
    year: yearSchema.optional(),
    from: isoDateSchema.optional(),
    to: isoDateSchema.optional(),
    sort: z.enum(['date_asc', 'date_desc']).optional(),
    limit: z.coerce.number().int().min(1).max(500).optional(),
  })
  .superRefine((value, ctx) => {
    if ((value.month === undefined) !== (value.year === undefined)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['month'],
        message: 'Provide both month and year.',
      });
    }
    if (value.from && value.to && value.from > value.to) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['from'],
        message: 'The start date must be on or before the end date.',
      });
    }
  });
